using DrAhmedClinic.Domain.Enums;

namespace DrAhmedClinic.Domain.Entities;

public class Review
{
    public int ReviewId { get; set; }
    public int? PatientId { get; set; }
    public int DoctorId { get; set; }
    public int? ClinicId { get; set; }
    public int? AppointmentId { get; set; }
    public byte Rating { get; set; }
    public string? Comment { get; set; }
    public byte Source { get; set; } = 0;   // 0=Website, 1=Google
    public bool IsApproved { get; set; }
    public bool IsFeatured { get; set; }
    public DateTime CreatedAt { get; set; }

    public Patient? Patient { get; set; }
    public Doctor Doctor { get; set; } = null!;
}

public class Faq
{
    public int Id { get; set; }
    public string Question { get; set; } = null!;
    public string Answer { get; set; } = null!;
    public string Category { get; set; } = "General";
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class Notification
{
    public int Id { get; set; }
    public RecipientType RecipientType { get; set; }
    public int RecipientId { get; set; }
    public NotificationChannel Channel { get; set; }
    public string? TemplateCode { get; set; }
    public string Message { get; set; } = null!;
    public NotificationStatus Status { get; set; } = NotificationStatus.Pending;
    public int? RelatedAppointmentId { get; set; }
    public DateTime? SentAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public Appointment? RelatedAppointment { get; set; }
}
