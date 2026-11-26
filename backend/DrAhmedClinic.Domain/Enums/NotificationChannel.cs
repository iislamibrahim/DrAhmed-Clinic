namespace DrAhmedClinic.Domain.Enums;

public enum NotificationChannel : byte
{
    WhatsApp = 0,
    Email = 1,
    SMS = 2,
    InApp = 3
}

public enum NotificationStatus : byte
{
    Pending = 0,
    Sent = 1,
    Failed = 2
}

public enum RecipientType : byte
{
    Patient = 0,
    Doctor = 1,
    Staff = 2
}
