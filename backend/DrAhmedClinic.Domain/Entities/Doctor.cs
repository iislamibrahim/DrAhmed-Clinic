namespace DrAhmedClinic.Domain.Entities;

public class Doctor
{
    public int DoctorId { get; set; }
    public string FullName { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public string? PhotoUrl { get; set; }
    public string Specialization { get; set; } = null!;
    public string? Bio { get; set; }
    public int? YearsOfExperience { get; set; }
    public decimal? DefaultConsultationFee { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Navigation
    public ICollection<DoctorQualification> Qualifications { get; set; } = new List<DoctorQualification>();
    public ICollection<DoctorCertification> Certifications { get; set; } = new List<DoctorCertification>();
    public ICollection<DoctorLanguage> Languages { get; set; } = new List<DoctorLanguage>();
    public ICollection<DoctorExpertiseArea> ExpertiseAreas { get; set; } = new List<DoctorExpertiseArea>();
    public ICollection<DoctorSocialMedia> SocialMedia { get; set; } = new List<DoctorSocialMedia>();
    public ICollection<DoctorClinic> DoctorClinics { get; set; } = new List<DoctorClinic>();
    public ICollection<DoctorService> DoctorServices { get; set; } = new List<DoctorService>();
    public ICollection<WorkingHours> WorkingHours { get; set; } = new List<WorkingHours>();
    public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
}
