namespace DrAhmedClinic.Domain.Entities;

public class WorkingHours
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public int ClinicId { get; set; }
    public byte DayOfWeek { get; set; }   // 0=Sunday ... 6=Saturday
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public Doctor Doctor { get; set; } = null!;
    public Clinic Clinic { get; set; } = null!;
}

public class Break
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public int ClinicId { get; set; }
    public byte? DayOfWeek { get; set; }
    public DateOnly? SpecificDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public string? Reason { get; set; }
    public Doctor Doctor { get; set; } = null!;
    public Clinic Clinic { get; set; } = null!;
}

public class Holiday
{
    public int Id { get; set; }
    public int? ClinicId { get; set; }
    public int? DoctorId { get; set; }
    public DateOnly HolidayDate { get; set; }
    public string? Reason { get; set; }
    public bool IsRecurringYearly { get; set; }
    public Clinic? Clinic { get; set; }
    public Doctor? Doctor { get; set; }
}

public class AppointmentSlotSettings
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public int ClinicId { get; set; }
    public int? ServiceId { get; set; }
    public int SlotIntervalMinutes { get; set; } = 30;
    public int MaxAppointmentsPerSlot { get; set; } = 1;
    public Doctor Doctor { get; set; } = null!;
    public Clinic Clinic { get; set; } = null!;
    public Service? Service { get; set; }
}
