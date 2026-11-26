namespace DrAhmedClinic.Domain.Entities;

public class DoctorQualification
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public string Title { get; set; } = null!;
    public string? Institution { get; set; }
    public int? YearObtained { get; set; }
    public int SortOrder { get; set; }
    public Doctor Doctor { get; set; } = null!;
}

public class DoctorCertification
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public string Name { get; set; } = null!;
    public string? IssuedBy { get; set; }
    public int? YearIssued { get; set; }
    public string? CertificateUrl { get; set; }
    public int SortOrder { get; set; }
    public Doctor Doctor { get; set; } = null!;
}

public class DoctorLanguage
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public string LanguageName { get; set; } = null!;
    public Doctor Doctor { get; set; } = null!;
}

public class DoctorExpertiseArea
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public string AreaName { get; set; } = null!;
    public int SortOrder { get; set; }
    public Doctor Doctor { get; set; } = null!;
}

public class DoctorSocialMedia
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public string Platform { get; set; } = null!;
    public string Url { get; set; } = null!;
    public Doctor Doctor { get; set; } = null!;
}

public class DoctorClinic
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public int ClinicId { get; set; }
    public decimal? ConsultationFeeOverride { get; set; }
    public bool IsPrimary { get; set; }
    public Doctor Doctor { get; set; } = null!;
    public Clinic Clinic { get; set; } = null!;
}
