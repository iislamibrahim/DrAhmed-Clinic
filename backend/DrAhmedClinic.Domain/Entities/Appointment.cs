using DrAhmedClinic.Domain.Enums;

namespace DrAhmedClinic.Domain.Entities;

public class Patient
{
    public int PatientId { get; set; }
    public string FullName { get; set; } = null!;
    public string Phone { get; set; } = null!;
    public string? Email { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public Gender? Gender { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
}

public class Appointment
{
    public int AppointmentId { get; set; }
    public string BookingReference { get; set; } = null!;
    public int PatientId { get; set; }
    public int DoctorId { get; set; }
    public int ClinicId { get; set; }
    public int ServiceId { get; set; }
    public DateOnly AppointmentDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public AppointmentStatus Status { get; set; } = AppointmentStatus.Pending;
    public BookingSource Source { get; set; } = BookingSource.Website;
    public string? Notes { get; set; }
    public string? CancelledReason { get; set; }
    public int? RescheduledFromAppointmentId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public Patient Patient { get; set; } = null!;
    public Doctor Doctor { get; set; } = null!;
    public Clinic Clinic { get; set; } = null!;
    public Service Service { get; set; } = null!;
    public Appointment? RescheduledFrom { get; set; }
    public ICollection<AppointmentStatusHistory> StatusHistory { get; set; } = new List<AppointmentStatusHistory>();
}

public class AppointmentStatusHistory
{
    public int Id { get; set; }
    public int AppointmentId { get; set; }
    public AppointmentStatus? OldStatus { get; set; }
    public AppointmentStatus NewStatus { get; set; }
    public int? ChangedByUserId { get; set; }
    public string? Note { get; set; }
    public DateTime ChangedAt { get; set; }
    public Appointment Appointment { get; set; } = null!;
    public User? ChangedByUser { get; set; }
}
