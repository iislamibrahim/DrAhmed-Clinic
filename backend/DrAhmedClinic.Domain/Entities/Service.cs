namespace DrAhmedClinic.Domain.Entities;

public class ServiceCategory
{
    public int ServiceCategoryId { get; set; }
    public string Name { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public ICollection<Service> Services { get; set; } = new List<Service>();
}

public class Service
{
    public int ServiceId { get; set; }
    public int? ServiceCategoryId { get; set; }
    public string Name { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public string? Description { get; set; }
    public int DurationMinutes { get; set; }
    public decimal BasePrice { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }

    public ServiceCategory? Category { get; set; }
    public ICollection<ServiceBenefit> Benefits { get; set; } = new List<ServiceBenefit>();
    public ICollection<ServicePreparationInstruction> PreparationInstructions { get; set; } = new List<ServicePreparationInstruction>();
    public ICollection<ServiceFaq> FAQs { get; set; } = new List<ServiceFaq>();
    public ICollection<DoctorService> DoctorServices { get; set; } = new List<DoctorService>();
}

public class ServiceBenefit
{
    public int Id { get; set; }
    public int ServiceId { get; set; }
    public string BenefitText { get; set; } = null!;
    public int SortOrder { get; set; }
    public Service Service { get; set; } = null!;
}

public class ServicePreparationInstruction
{
    public int Id { get; set; }
    public int ServiceId { get; set; }
    public string InstructionText { get; set; } = null!;
    public int SortOrder { get; set; }
    public Service Service { get; set; } = null!;
}

public class ServiceFaq
{
    public int Id { get; set; }
    public int ServiceId { get; set; }
    public string Question { get; set; } = null!;
    public string Answer { get; set; } = null!;
    public int SortOrder { get; set; }
    public Service Service { get; set; } = null!;
}

public class DoctorService
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public int ServiceId { get; set; }
    public decimal? PriceOverride { get; set; }
    public int? DurationOverrideMinutes { get; set; }
    public bool IsActive { get; set; } = true;
    public Doctor Doctor { get; set; } = null!;
    public Service Service { get; set; } = null!;
}
