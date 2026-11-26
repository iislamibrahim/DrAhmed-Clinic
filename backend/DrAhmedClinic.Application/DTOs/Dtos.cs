namespace DrAhmedClinic.Application.DTOs;

// ── Clinic ──────────────────────────────────────────────────────────────
public record ClinicDto(
    int ClinicId,
    string Name,
    string Slug,
    string AddressLine,
    string City,
    string? Governorate,
    decimal? Latitude,
    decimal? Longitude,
    string? Phone,
    string? WhatsAppNumber,
    string? Email,
    string? LogoUrl
);

// ── Doctor ──────────────────────────────────────────────────────────────
public record DoctorListDto(
    int DoctorId,
    string FullName,
    string Slug,
    string? PhotoUrl,
    string Specialization,
    int? YearsOfExperience,
    decimal? DefaultConsultationFee
);

public record DoctorDetailDto(
    int DoctorId,
    string FullName,
    string Slug,
    string? PhotoUrl,
    string Specialization,
    string? Bio,
    int? YearsOfExperience,
    decimal? DefaultConsultationFee,
    IEnumerable<QualificationDto> Qualifications,
    IEnumerable<CertificationDto> Certifications,
    IEnumerable<string> Languages,
    IEnumerable<string> ExpertiseAreas,
    IEnumerable<SocialMediaDto> SocialMedia,
    IEnumerable<DoctorClinicLinkDto> Clinics
);

public record QualificationDto(string Title, string? Institution, int? YearObtained);
public record CertificationDto(string Name, string? IssuedBy, int? YearIssued, string? CertificateUrl);
public record SocialMediaDto(string Platform, string Url);
public record DoctorClinicLinkDto(int ClinicId, string ClinicName, string? Address, bool IsPrimary, decimal? Fee);

// ── Service ──────────────────────────────────────────────────────────────
public record ServiceListDto(
    int ServiceId,
    string Name,
    string Slug,
    string? Description,
    int DurationMinutes,
    decimal BasePrice,
    string? ImageUrl,
    string? CategoryName
);

public record ServiceDetailDto(
    int ServiceId,
    string Name,
    string Slug,
    string? Description,
    int DurationMinutes,
    decimal BasePrice,
    string? ImageUrl,
    string? CategoryName,
    IEnumerable<string> Benefits,
    IEnumerable<string> PreparationInstructions,
    IEnumerable<ServiceFaqDto> FAQs
);

public record ServiceFaqDto(string Question, string Answer);

// ── Review ──────────────────────────────────────────────────────────────
public record ReviewDto(
    int ReviewId,
    string? PatientName,
    int Rating,
    string? Comment,
    DateTime CreatedAt
);

// ── FAQ ─────────────────────────────────────────────────────────────────
public record FaqDto(int Id, string Question, string Answer, string Category);

// ── Availability & Appointments ─────────────────────────────────────────
public record TimeSlotDto(TimeOnly StartTime, TimeOnly EndTime, bool IsAvailable);

public record CreateAppointmentRequest(
    int DoctorId,
    int ClinicId,
    int ServiceId,
    DateOnly AppointmentDate,
    TimeOnly StartTime,
    string PatientFullName,
    string PatientPhone,
    string? PatientEmail,
    DateOnly? PatientDateOfBirth,
    byte? PatientGender,
    string? Notes
);

public record AppointmentConfirmationDto(
    string BookingReference,
    string DoctorName,
    string ClinicName,
    string ServiceName,
    DateOnly AppointmentDate,
    TimeOnly StartTime,
    TimeOnly EndTime,
    string PatientName,
    string Status
);

public record CancelAppointmentRequest(string? Reason);

public record RescheduleAppointmentRequest(DateOnly NewDate, TimeOnly NewStartTime);

// ── Auth ──────────────────────────────────────────────────────────────
public record LoginRequest(string Email, string Password);

public record LoginResponse(
    string AccessToken,
    string FullName,
    string Email,
    string Role,
    int? DoctorId,
    int? ClinicId
);

// ── Dashboard ─────────────────────────────────────────────────────────
public record DashboardSummaryDto(
    int TodayTotal,
    int TodayPending,
    int TodayConfirmed,
    int TodayCompleted,
    int TodayCancelled,
    IEnumerable<AppointmentListItemDto> UpcomingAppointments
);

public record AppointmentListItemDto(
    int AppointmentId,
    string BookingReference,
    string PatientName,
    string PatientPhone,
    string ServiceName,
    DateOnly AppointmentDate,
    TimeOnly StartTime,
    TimeOnly EndTime,
    string Status,
    string Source
);

// ── Patient ───────────────────────────────────────────────────────────
public record PatientListDto(int PatientId, string FullName, string Phone, string? Email, int AppointmentCount);

public record PatientDetailDto(
    int PatientId,
    string FullName,
    string Phone,
    string? Email,
    DateOnly? DateOfBirth,
    string? Gender,
    string? Notes,
    IEnumerable<AppointmentListItemDto> Appointments
);

public record UpdatePatientNotesRequest(string? Notes);
