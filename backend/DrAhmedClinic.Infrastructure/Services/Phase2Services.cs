using DrAhmedClinic.Application.DTOs;
using DrAhmedClinic.Application.Interfaces;
using DrAhmedClinic.Domain.Entities;
using DrAhmedClinic.Domain.Enums;
using DrAhmedClinic.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DrAhmedClinic.Infrastructure.Services;

public class AvailabilityService(ClinicDbContext db) : IAvailabilityService
{
    public async Task<IEnumerable<TimeSlotDto>> GetAvailableSlotsAsync(
        int doctorId, int clinicId, int serviceId, DateOnly date)
    {
        // 1. Check holiday
        var dayNumber = (byte)date.DayOfWeek;
        bool isHoliday = await db.Holidays.AnyAsync(h =>
            (h.ClinicId == clinicId || h.DoctorId == doctorId) &&
            h.HolidayDate == date);
        if (isHoliday) return [];

        // 2. Working hours for that day
        var workingHours = await db.WorkingHours
            .Where(w => w.DoctorId == doctorId && w.ClinicId == clinicId && w.DayOfWeek == dayNumber)
            .ToListAsync();
        if (!workingHours.Any()) return [];

        // 3. Slot settings (service-specific first, then general)
        var settings = await db.AppointmentSlotSettings
            .Where(s => s.DoctorId == doctorId && s.ClinicId == clinicId &&
                (s.ServiceId == serviceId || s.ServiceId == null))
            .OrderByDescending(s => s.ServiceId)
            .FirstOrDefaultAsync()
            ?? new AppointmentSlotSettings { SlotIntervalMinutes = 30, MaxAppointmentsPerSlot = 1 };

        // 4. Service duration
        var service = await db.Services.FindAsync(serviceId)
            ?? throw new ArgumentException("Service not found");
        var duration = TimeSpan.FromMinutes(service.DurationMinutes);
        var interval = TimeSpan.FromMinutes(settings.SlotIntervalMinutes);

        // 5. Breaks for this day
        var breaks = await db.Breaks
            .Where(b => b.DoctorId == doctorId && b.ClinicId == clinicId &&
                (b.DayOfWeek == dayNumber || b.SpecificDate == date))
            .ToListAsync();

        // 6. Existing bookings
        var booked = await db.Appointments
            .Where(a => a.DoctorId == doctorId && a.AppointmentDate == date &&
                a.Status != AppointmentStatus.Cancelled && a.Status != AppointmentStatus.Rescheduled)
            .Select(a => new { a.StartTime, a.EndTime })
            .ToListAsync();

        // 7. Generate slots
        var slots = new List<TimeSlotDto>();
        foreach (var wh in workingHours)
        {
            var cursor = wh.StartTime;
            while (cursor.Add(duration) <= wh.EndTime)
            {
                var slotStart = cursor;
                var slotEnd = cursor.Add(duration);

                bool overlapsBreak = breaks.Any(b =>
                    slotStart < b.EndTime && slotEnd > b.StartTime);

                if (!overlapsBreak)
                {
                    int bookedCount = booked.Count(a =>
                        slotStart < a.EndTime && slotEnd > a.StartTime);

                    slots.Add(new TimeSlotDto(slotStart, slotEnd,
                        bookedCount < settings.MaxAppointmentsPerSlot));
                }

                cursor = cursor.Add(interval);
            }
        }

        return slots;
    }
}

public class AppointmentService(ClinicDbContext db, IAvailabilityService availabilityService) : IAppointmentService
{
    public async Task<AppointmentConfirmationDto> CreateAsync(CreateAppointmentRequest req)
    {
        // Validate slot still available
        var slots = await availabilityService.GetAvailableSlotsAsync(
            req.DoctorId, req.ClinicId, req.ServiceId, req.AppointmentDate);

        bool slotFree = slots.Any(s => s.StartTime == req.StartTime && s.IsAvailable);
        if (!slotFree)
            throw new InvalidOperationException("The selected time slot is no longer available. Please choose another.");

        // Upsert patient by phone
        var patient = await db.Patients.IgnoreQueryFilters()
            .FirstOrDefaultAsync(p => p.Phone == req.PatientPhone);

        if (patient is null)
        {
            patient = new Patient
            {
                FullName = req.PatientFullName,
                Phone = req.PatientPhone,
                Email = req.PatientEmail,
                DateOfBirth = req.PatientDateOfBirth,
                Gender = req.PatientGender.HasValue ? (Gender)req.PatientGender.Value : null,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            db.Patients.Add(patient);
            await db.SaveChangesAsync();
        }

        // Fetch service for duration
        var service = await db.Services.FindAsync(req.ServiceId)
            ?? throw new ArgumentException("Service not found");

        var endTime = req.StartTime.Add(TimeSpan.FromMinutes(service.DurationMinutes));

        // Create appointment in a transaction
        await using var tx = await db.Database.BeginTransactionAsync(
            System.Data.IsolationLevel.Serializable);

        try
        {
            // Double-check slot inside transaction
            bool conflict = await db.Appointments.AnyAsync(a =>
                a.DoctorId == req.DoctorId &&
                a.AppointmentDate == req.AppointmentDate &&
                a.Status != AppointmentStatus.Cancelled &&
                a.Status != AppointmentStatus.Rescheduled &&
                a.StartTime < endTime && a.EndTime > req.StartTime);

            if (conflict)
                throw new InvalidOperationException("The selected time slot was just booked. Please choose another.");

            var appt = new Appointment
            {
                BookingReference = "PENDING",
                PatientId = patient.PatientId,
                DoctorId = req.DoctorId,
                ClinicId = req.ClinicId,
                ServiceId = req.ServiceId,
                AppointmentDate = req.AppointmentDate,
                StartTime = req.StartTime,
                EndTime = endTime,
                Status = AppointmentStatus.Pending,
                Source = BookingSource.Website,
                Notes = req.Notes,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            db.Appointments.Add(appt);
            await db.SaveChangesAsync();

            // Generate human-readable reference after INSERT (real ID available now)
            appt.BookingReference = $"APT-{DateTime.UtcNow.Year}-{appt.AppointmentId:D6}";
            await db.SaveChangesAsync();

            // Write initial status history
            db.AppointmentStatusHistory.Add(new AppointmentStatusHistory
            {
                AppointmentId = appt.AppointmentId,
                OldStatus = null,
                NewStatus = AppointmentStatus.Pending,
                Note = "Created via website",
                ChangedAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync();

            await tx.CommitAsync();
            return await BuildConfirmationDto(appt.AppointmentId);
        }
        catch
        {
            await tx.RollbackAsync();
            throw;
        }
    }

    public async Task<AppointmentConfirmationDto?> GetByReferenceAsync(string reference)
    {
        var appt = await db.Appointments.IgnoreQueryFilters()
            .FirstOrDefaultAsync(a => a.BookingReference == reference);
        if (appt is null) return null;
        return await BuildConfirmationDto(appt.AppointmentId);
    }

    public async Task CancelAsync(int appointmentId, int? userId, string? reason)
    {
        var appt = await db.Appointments.FindAsync(appointmentId)
            ?? throw new KeyNotFoundException("Appointment not found");

        var old = appt.Status;
        appt.Status = AppointmentStatus.Cancelled;
        appt.CancelledReason = reason;
        appt.UpdatedAt = DateTime.UtcNow;

        db.AppointmentStatusHistory.Add(new AppointmentStatusHistory
        {
            AppointmentId = appointmentId, OldStatus = old,
            NewStatus = AppointmentStatus.Cancelled, ChangedByUserId = userId,
            Note = reason, ChangedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync();
    }

    public async Task ConfirmAsync(int appointmentId, int userId)
        => await ChangeStatus(appointmentId, userId, AppointmentStatus.Confirmed, "Confirmed by staff");

    public async Task CompleteAsync(int appointmentId, int userId)
        => await ChangeStatus(appointmentId, userId, AppointmentStatus.Completed, "Marked completed");

    public async Task<AppointmentConfirmationDto> RescheduleAsync(
        int appointmentId, int? userId, RescheduleAppointmentRequest req)
    {
        var old = await db.Appointments.IgnoreQueryFilters()
            .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId)
            ?? throw new KeyNotFoundException("Appointment not found");

        // Mark old as rescheduled
        old.Status = AppointmentStatus.Rescheduled;
        old.UpdatedAt = DateTime.UtcNow;
        db.AppointmentStatusHistory.Add(new AppointmentStatusHistory
        {
            AppointmentId = appointmentId, OldStatus = AppointmentStatus.Confirmed,
            NewStatus = AppointmentStatus.Rescheduled, ChangedByUserId = userId,
            ChangedAt = DateTime.UtcNow
        });

        var service = await db.Services.FindAsync(old.ServiceId)!;
        var newEnd = req.NewStartTime.Add(TimeSpan.FromMinutes(service!.DurationMinutes));

        var newAppt = new Appointment
        {
            BookingReference = "PENDING",
            PatientId = old.PatientId, DoctorId = old.DoctorId,
            ClinicId = old.ClinicId, ServiceId = old.ServiceId,
            AppointmentDate = req.NewDate, StartTime = req.NewStartTime, EndTime = newEnd,
            Status = AppointmentStatus.Pending, Source = old.Source,
            RescheduledFromAppointmentId = old.AppointmentId,
            CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow
        };
        db.Appointments.Add(newAppt);
        await db.SaveChangesAsync();

        newAppt.BookingReference = $"APT-{DateTime.UtcNow.Year}-{newAppt.AppointmentId:D6}";
        db.AppointmentStatusHistory.Add(new AppointmentStatusHistory
        {
            AppointmentId = newAppt.AppointmentId, NewStatus = AppointmentStatus.Pending,
            Note = $"Rescheduled from {old.BookingReference}", ChangedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync();

        return await BuildConfirmationDto(newAppt.AppointmentId);
    }

    public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(int? clinicId, int? doctorId)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var todayAppts = db.Appointments.IgnoreQueryFilters()
            .Where(a => a.AppointmentDate == today);

        if (clinicId.HasValue) todayAppts = todayAppts.Where(a => a.ClinicId == clinicId);
        if (doctorId.HasValue) todayAppts = todayAppts.Where(a => a.DoctorId == doctorId);

        var list = await todayAppts
            .Include(a => a.Patient).Include(a => a.Service)
            .ToListAsync();

        var upcoming = await db.Appointments.IgnoreQueryFilters()
            .Include(a => a.Patient).Include(a => a.Service)
            .Where(a => a.AppointmentDate >= today &&
                a.Status != AppointmentStatus.Cancelled &&
                a.Status != AppointmentStatus.Rescheduled)
            .OrderBy(a => a.AppointmentDate).ThenBy(a => a.StartTime)
            .Take(10)
            .ToListAsync();

        return new DashboardSummaryDto(
            list.Count,
            list.Count(a => a.Status == AppointmentStatus.Pending),
            list.Count(a => a.Status == AppointmentStatus.Confirmed),
            list.Count(a => a.Status == AppointmentStatus.Completed),
            list.Count(a => a.Status == AppointmentStatus.Cancelled),
            upcoming.Select(ToListItem)
        );
    }

    public async Task<IEnumerable<AppointmentListItemDto>> GetListAsync(
        int? clinicId, int? doctorId, DateOnly? date, string? status, int page, int pageSize)
    {
        var query = db.Appointments.IgnoreQueryFilters()
            .Include(a => a.Patient).Include(a => a.Service).AsQueryable();

        if (clinicId.HasValue) query = query.Where(a => a.ClinicId == clinicId);
        if (doctorId.HasValue) query = query.Where(a => a.DoctorId == doctorId);
        if (date.HasValue) query = query.Where(a => a.AppointmentDate == date);
        if (!string.IsNullOrEmpty(status) && Enum.TryParse<AppointmentStatus>(status, true, out var s))
            query = query.Where(a => a.Status == s);

        return await query
            .OrderByDescending(a => a.AppointmentDate).ThenBy(a => a.StartTime)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(a => ToListItem(a))
            .ToListAsync();
    }

    // ── Private helpers ────────────────────────────────────────────────
    private async Task ChangeStatus(int appointmentId, int userId,
        AppointmentStatus newStatus, string note)
    {
        var appt = await db.Appointments.FindAsync(appointmentId)
            ?? throw new KeyNotFoundException("Appointment not found");
        var old = appt.Status;
        appt.Status = newStatus;
        appt.UpdatedAt = DateTime.UtcNow;
        db.AppointmentStatusHistory.Add(new AppointmentStatusHistory
        {
            AppointmentId = appointmentId, OldStatus = old, NewStatus = newStatus,
            ChangedByUserId = userId, Note = note, ChangedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync();
    }

    private async Task<AppointmentConfirmationDto> BuildConfirmationDto(int id)
    {
        var a = await db.Appointments.IgnoreQueryFilters()
            .Include(a => a.Patient).Include(a => a.Doctor)
            .Include(a => a.Clinic).Include(a => a.Service)
            .FirstAsync(a => a.AppointmentId == id);

        return new AppointmentConfirmationDto(
            a.BookingReference, a.Doctor.FullName, a.Clinic.Name, a.Service.Name,
            a.AppointmentDate, a.StartTime, a.EndTime, a.Patient.FullName, a.Status.ToString());
    }

    private static AppointmentListItemDto ToListItem(Appointment a) =>
        new(a.AppointmentId, a.BookingReference, a.Patient.FullName, a.Patient.Phone,
            a.Service.Name, a.AppointmentDate, a.StartTime, a.EndTime,
            a.Status.ToString(), a.Source.ToString());
}

public class PatientService(ClinicDbContext db) : IPatientService
{
    public async Task<IEnumerable<PatientListDto>> GetListAsync(int? clinicId, int? doctorId, int page, int pageSize)
    {
        var query = db.Patients.IgnoreQueryFilters()
            .Include(p => p.Appointments).AsQueryable();

        if (clinicId.HasValue)
            query = query.Where(p => p.Appointments.Any(a => a.ClinicId == clinicId));
        if (doctorId.HasValue)
            query = query.Where(p => p.Appointments.Any(a => a.DoctorId == doctorId));

        return await query.OrderBy(p => p.FullName)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(p => new PatientListDto(p.PatientId, p.FullName, p.Phone, p.Email, p.Appointments.Count))
            .ToListAsync();
    }

    public async Task<PatientDetailDto?> GetByIdAsync(int patientId, int? clinicId, int? doctorId)
    {
        var p = await db.Patients.IgnoreQueryFilters()
            .Include(p => p.Appointments.OrderByDescending(a => a.AppointmentDate))
                .ThenInclude(a => a.Service)
            .FirstOrDefaultAsync(p => p.PatientId == patientId);
        if (p is null) return null;

        var appts = p.Appointments.AsEnumerable();
        if (clinicId.HasValue) appts = appts.Where(a => a.ClinicId == clinicId);
        if (doctorId.HasValue) appts = appts.Where(a => a.DoctorId == doctorId);

        return new PatientDetailDto(
            p.PatientId, p.FullName, p.Phone, p.Email, p.DateOfBirth,
            p.Gender?.ToString(), p.Notes,
            appts.Select(a => new AppointmentListItemDto(
                a.AppointmentId, a.BookingReference, p.FullName, p.Phone,
                a.Service.Name, a.AppointmentDate, a.StartTime, a.EndTime,
                a.Status.ToString(), a.Source.ToString()))
        );
    }

    public async Task UpdateNotesAsync(int patientId, string? notes)
    {
        var p = await db.Patients.IgnoreQueryFilters()
            .FirstOrDefaultAsync(p => p.PatientId == patientId)
            ?? throw new KeyNotFoundException("Patient not found");
        p.Notes = notes;
        p.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
    }
}

public class AuthService(ClinicDbContext db, IJwtTokenService jwtService) : IAuthService
{
    public async Task<LoginResponse?> LoginAsync(LoginRequest req)
    {
        var user = await db.Users.IgnoreQueryFilters()
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == req.Email && u.IsActive);

        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return null;

        user.LastLoginAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        var token = jwtService.GenerateToken(user);
        return new LoginResponse(token, user.FullName, user.Email, user.Role.Name, user.DoctorId, user.ClinicId);
    }
}
