using DrAhmedClinic.Application.DTOs;
using DrAhmedClinic.Application.Interfaces;
using DrAhmedClinic.Domain.Entities;
using DrAhmedClinic.Domain.Enums;
using DrAhmedClinic.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DrAhmedClinic.Infrastructure.Services;

public class ClinicService(ClinicDbContext db) : IClinicService
{
    public async Task<IEnumerable<ClinicDto>> GetAllAsync()
    {
        return await db.Clinics
            .Select(c => new ClinicDto(c.ClinicId, c.Name, c.Slug, c.AddressLine, c.City, c.Governorate,
                c.Latitude, c.Longitude, c.Phone, c.WhatsAppNumber, c.Email, c.LogoUrl))
            .ToListAsync();
    }

    public async Task<ClinicDto?> GetBySlugAsync(string slug)
    {
        return await db.Clinics
            .Where(c => c.Slug == slug)
            .Select(c => new ClinicDto(c.ClinicId, c.Name, c.Slug, c.AddressLine, c.City, c.Governorate,
                c.Latitude, c.Longitude, c.Phone, c.WhatsAppNumber, c.Email, c.LogoUrl))
            .FirstOrDefaultAsync();
    }
}

public class DoctorService(ClinicDbContext db) : IDoctorService
{
    public async Task<IEnumerable<DoctorListDto>> GetAllAsync(int? clinicId = null)
    {
        var query = db.Doctors.AsQueryable();
        if (clinicId.HasValue)
            query = query.Where(d => d.DoctorClinics.Any(dc => dc.ClinicId == clinicId.Value));

        return await query.Select(d => new DoctorListDto(
            d.DoctorId, d.FullName, d.Slug, d.PhotoUrl, d.Specialization,
            d.YearsOfExperience, d.DefaultConsultationFee)).ToListAsync();
    }

    public async Task<DoctorDetailDto?> GetBySlugAsync(string slug)
    {
        var d = await db.Doctors
            .Include(d => d.Qualifications.OrderBy(q => q.SortOrder))
            .Include(d => d.Certifications.OrderBy(c => c.SortOrder))
            .Include(d => d.Languages)
            .Include(d => d.ExpertiseAreas.OrderBy(e => e.SortOrder))
            .Include(d => d.SocialMedia)
            .Include(d => d.DoctorClinics).ThenInclude(dc => dc.Clinic)
            .FirstOrDefaultAsync(d => d.Slug == slug);

        if (d is null) return null;

        return new DoctorDetailDto(
            d.DoctorId, d.FullName, d.Slug, d.PhotoUrl, d.Specialization, d.Bio,
            d.YearsOfExperience, d.DefaultConsultationFee,
            d.Qualifications.Select(q => new QualificationDto(q.Title, q.Institution, q.YearObtained)),
            d.Certifications.Select(c => new CertificationDto(c.Name, c.IssuedBy, c.YearIssued, c.CertificateUrl)),
            d.Languages.Select(l => l.LanguageName),
            d.ExpertiseAreas.Select(e => e.AreaName),
            d.SocialMedia.Select(s => new SocialMediaDto(s.Platform, s.Url)),
            d.DoctorClinics.Select(dc => new DoctorClinicLinkDto(
                dc.ClinicId, dc.Clinic.Name, dc.Clinic.AddressLine, dc.IsPrimary,
                dc.ConsultationFeeOverride ?? d.DefaultConsultationFee))
        );
    }
}

public class ServiceService(ClinicDbContext db) : IServiceService
{
    public async Task<IEnumerable<ServiceListDto>> GetAllAsync(int? categoryId = null, int? doctorId = null)
    {
        var query = db.Services
            .Include(s => s.Category)
            .AsQueryable();

        if (categoryId.HasValue)
            query = query.Where(s => s.ServiceCategoryId == categoryId.Value);
        if (doctorId.HasValue)
            query = query.Where(s => s.DoctorServices.Any(ds => ds.DoctorId == doctorId.Value && ds.IsActive));

        return await query.Select(s => new ServiceListDto(
            s.ServiceId, s.Name, s.Slug, s.Description, s.DurationMinutes, s.BasePrice,
            s.ImageUrl, s.Category != null ? s.Category.Name : null)).ToListAsync();
    }

    public async Task<ServiceDetailDto?> GetBySlugAsync(string slug)
    {
        var s = await db.Services
            .Include(s => s.Category)
            .Include(s => s.Benefits.OrderBy(b => b.SortOrder))
            .Include(s => s.PreparationInstructions.OrderBy(p => p.SortOrder))
            .Include(s => s.FAQs.OrderBy(f => f.SortOrder))
            .FirstOrDefaultAsync(s => s.Slug == slug);

        if (s is null) return null;

        return new ServiceDetailDto(
            s.ServiceId, s.Name, s.Slug, s.Description, s.DurationMinutes, s.BasePrice,
            s.ImageUrl, s.Category?.Name,
            s.Benefits.Select(b => b.BenefitText),
            s.PreparationInstructions.Select(p => p.InstructionText),
            s.FAQs.Select(f => new ServiceFaqDto(f.Question, f.Answer))
        );
    }
}

public class ReviewService(ClinicDbContext db) : IReviewService
{
    public async Task<IEnumerable<ReviewDto>> GetFeaturedAsync(int? doctorId = null)
    {
        var query = db.Reviews.Include(r => r.Patient)
            .Where(r => r.IsApproved && r.IsFeatured);

        if (doctorId.HasValue)
            query = query.Where(r => r.DoctorId == doctorId.Value);

        return await query.OrderByDescending(r => r.CreatedAt)
            .Select(r => new ReviewDto(r.ReviewId, r.Patient != null ? r.Patient.FullName : "Anonymous",
                r.Rating, r.Comment, r.CreatedAt))
            .ToListAsync();
    }
}

public class FaqService(ClinicDbContext db) : IFaqService
{
    public async Task<IEnumerable<FaqDto>> GetAllAsync(string? category = null)
    {
        var query = db.Faqs.Where(f => f.IsActive);
        if (!string.IsNullOrEmpty(category))
            query = query.Where(f => f.Category == category);

        return await query.OrderBy(f => f.SortOrder)
            .Select(f => new FaqDto(f.Id, f.Question, f.Answer, f.Category))
            .ToListAsync();
    }
}
