using DrAhmedClinic.Domain.Entities;
using DrAhmedClinic.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace DrAhmedClinic.Infrastructure.Persistence;

/// <summary>
/// Seeds the database with realistic demo data on first run.
/// </summary>
public static class DataSeeder
{
    public static async Task SeedAsync(ClinicDbContext db)
    {
        if (await db.Clinics.IgnoreQueryFilters().AnyAsync()) return;

        // ── Roles ──────────────────────────────────────────
        var roleOwner        = new Role { Name = RoleNames.Owner };
        var roleAdmin        = new Role { Name = RoleNames.Admin };
        var roleReceptionist = new Role { Name = RoleNames.Receptionist };
        var roleDoctor       = new Role { Name = RoleNames.Doctor };
        db.Roles.AddRange(roleOwner, roleAdmin, roleReceptionist, roleDoctor);

        // ── Clinic ─────────────────────────────────────────
        var clinic = new Clinic
        {
            Name = "Dr. Ahmed Kamel Clinic",
            Slug = "dr-ahmed-kamel-giza",
            AddressLine = "123 Medical Center Blvd, Floor 3",
            City = "Giza",
            Governorate = "Giza",
            Latitude = 30.013056m,
            Longitude = 31.208853m,
            Phone = "+20225551234",
            WhatsAppNumber = "+201001234567",
            Email = "info@drahmedkamel.com",
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        db.Clinics.Add(clinic);

        // ── Doctor ─────────────────────────────────────────
        var doctor = new Doctor
        {
            FullName = "Dr. Ahmed Kamel",
            Slug = "dr-ahmed-kamel",
            PhotoUrl = null,
            Specialization = "Internal Medicine Specialist",
            Bio = "Dr. Ahmed Kamel is a board-certified Internal Medicine Specialist with over 15 years of clinical practice. He is dedicated to preventative medicine and managing complex chronic diseases, building his approach on active listening and clear patient communication.",
            YearsOfExperience = 15,
            DefaultConsultationFee = 300,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        db.Doctors.Add(doctor);

        // ── Doctor Sub-data ────────────────────────────────
        doctor.Qualifications.Add(new DoctorQualification { Title = "MBBCh", Institution = "Cairo University Faculty of Medicine", YearObtained = 2006, SortOrder = 0 });
        doctor.Qualifications.Add(new DoctorQualification { Title = "MD Internal Medicine", Institution = "Ain Shams University", YearObtained = 2012, SortOrder = 1 });

        doctor.Certifications.Add(new DoctorCertification { Name = "Board Certification in Internal Medicine", IssuedBy = "Egyptian Medical Syndicate", YearIssued = 2013, SortOrder = 0 });
        doctor.Certifications.Add(new DoctorCertification { Name = "Advanced Cardiac Life Support (ACLS)", IssuedBy = "American Heart Association", YearIssued = 2020, SortOrder = 1 });

        doctor.Languages.Add(new DoctorLanguage { LanguageName = "Arabic" });
        doctor.Languages.Add(new DoctorLanguage { LanguageName = "English" });

        doctor.ExpertiseAreas.Add(new DoctorExpertiseArea { AreaName = "Diabetes Management", SortOrder = 0 });
        doctor.ExpertiseAreas.Add(new DoctorExpertiseArea { AreaName = "Hypertension", SortOrder = 1 });
        doctor.ExpertiseAreas.Add(new DoctorExpertiseArea { AreaName = "Lipid Disorders", SortOrder = 2 });
        doctor.ExpertiseAreas.Add(new DoctorExpertiseArea { AreaName = "Preventive Medicine", SortOrder = 3 });
        doctor.ExpertiseAreas.Add(new DoctorExpertiseArea { AreaName = "Thyroid Disorders", SortOrder = 4 });

        doctor.SocialMedia.Add(new DoctorSocialMedia { Platform = "Facebook", Url = "https://facebook.com/drahmedkamel" });
        doctor.SocialMedia.Add(new DoctorSocialMedia { Platform = "Instagram", Url = "https://instagram.com/drahmedkamel" });

        // ── DoctorClinic link ──────────────────────────────
        var doctorClinicLink = new DoctorClinic { Doctor = doctor, Clinic = clinic, IsPrimary = true };
        db.DoctorClinics.Add(doctorClinicLink);

        // ── Service Categories ─────────────────────────────
        var catGeneral = new ServiceCategory { Name = "General Medicine", Slug = "general-medicine" };
        var catChronic = new ServiceCategory { Name = "Chronic Disease", Slug = "chronic-disease" };
        db.ServiceCategories.AddRange(catGeneral, catChronic);

        // ── Services ───────────────────────────────────────
        var svcCheckup = new Service
        {
            Name = "General Checkup", Slug = "general-checkup",
            Description = "A comprehensive head-to-toe physical examination to assess your overall health status and detect any potential issues early.",
            DurationMinutes = 30, BasePrice = 300, IsActive = true, CreatedAt = DateTime.UtcNow,
            Category = catGeneral
        };
        svcCheckup.Benefits.Add(new ServiceBenefit { BenefitText = "Full physical examination", SortOrder = 0 });
        svcCheckup.Benefits.Add(new ServiceBenefit { BenefitText = "Blood pressure & pulse check", SortOrder = 1 });
        svcCheckup.Benefits.Add(new ServiceBenefit { BenefitText = "Lab referrals if needed", SortOrder = 2 });
        svcCheckup.FAQs.Add(new ServiceFaq { Question = "How often should I get a general checkup?", Answer = "Once a year for adults, more frequently if you have chronic conditions.", SortOrder = 0 });

        var svcDiabetes = new Service
        {
            Name = "Diabetes Management", Slug = "diabetes-management",
            Description = "Personalized diabetes care including blood sugar monitoring, medication adjustment, diet counseling, and complication screening.",
            DurationMinutes = 45, BasePrice = 350, IsActive = true, CreatedAt = DateTime.UtcNow,
            Category = catChronic
        };
        svcDiabetes.Benefits.Add(new ServiceBenefit { BenefitText = "HbA1c & glucose monitoring review", SortOrder = 0 });
        svcDiabetes.Benefits.Add(new ServiceBenefit { BenefitText = "Medication dose adjustment", SortOrder = 1 });
        svcDiabetes.Benefits.Add(new ServiceBenefit { BenefitText = "Foot & kidney complication screening", SortOrder = 2 });
        svcDiabetes.PreparationInstructions.Add(new ServicePreparationInstruction { InstructionText = "Fast for 8 hours before the appointment (water is allowed).", SortOrder = 0 });
        svcDiabetes.PreparationInstructions.Add(new ServicePreparationInstruction { InstructionText = "Bring your home glucose readings from the last 2 weeks.", SortOrder = 1 });

        var svcHypertension = new Service
        {
            Name = "Hypertension Follow-up", Slug = "hypertension-followup",
            Description = "Regular monitoring and management of blood pressure to prevent cardiovascular complications.",
            DurationMinutes = 30, BasePrice = 300, IsActive = true, CreatedAt = DateTime.UtcNow,
            Category = catChronic
        };
        svcHypertension.Benefits.Add(new ServiceBenefit { BenefitText = "Blood pressure measurement & trend review", SortOrder = 0 });
        svcHypertension.Benefits.Add(new ServiceBenefit { BenefitText = "Medication review", SortOrder = 1 });

        var svcChronic = new Service
        {
            Name = "Chronic Disease Management", Slug = "chronic-disease-management",
            Description = "Comprehensive management for multiple co-existing chronic conditions in a single visit.",
            DurationMinutes = 60, BasePrice = 400, IsActive = true, CreatedAt = DateTime.UtcNow,
            Category = catChronic
        };
        svcChronic.Benefits.Add(new ServiceBenefit { BenefitText = "Multi-condition management in one visit", SortOrder = 0 });
        svcChronic.Benefits.Add(new ServiceBenefit { BenefitText = "Medication reconciliation", SortOrder = 1 });
        svcChronic.Benefits.Add(new ServiceBenefit { BenefitText = "Personalized care plan", SortOrder = 2 });

        var svcOnline = new Service
        {
            Name = "Online Consultation", Slug = "online-consultation",
            Description = "Get medical advice, prescription renewals, and follow-up care from the comfort of your home via video or phone.",
            DurationMinutes = 20, BasePrice = 200, IsActive = true, CreatedAt = DateTime.UtcNow,
            Category = catGeneral
        };
        svcOnline.Benefits.Add(new ServiceBenefit { BenefitText = "No travel required", SortOrder = 0 });
        svcOnline.Benefits.Add(new ServiceBenefit { BenefitText = "Prescription renewal available", SortOrder = 1 });
        svcOnline.FAQs.Add(new ServiceFaq { Question = "What platform is used for the online consultation?", Answer = "We use WhatsApp Video or a phone call, whichever you prefer.", SortOrder = 0 });

        db.Services.AddRange(svcCheckup, svcDiabetes, svcHypertension, svcChronic, svcOnline);

        // ── DoctorServices ─────────────────────────────────
        db.DoctorServices.AddRange(
            new DoctorService { Doctor = doctor, Service = svcCheckup, IsActive = true },
            new DoctorService { Doctor = doctor, Service = svcDiabetes, IsActive = true },
            new DoctorService { Doctor = doctor, Service = svcHypertension, IsActive = true },
            new DoctorService { Doctor = doctor, Service = svcChronic, IsActive = true },
            new DoctorService { Doctor = doctor, Service = svcOnline, IsActive = true }
        );

        // ── Working Hours (Sat–Thu, split shift) ───────────
        // DayOfWeek: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
        byte[] workDays = [0, 1, 2, 3, 4, 6]; // Sun–Thu + Sat (Fri = day off)
        foreach (var day in workDays)
        {
            db.WorkingHours.Add(new WorkingHours { Doctor = doctor, Clinic = clinic, DayOfWeek = day, StartTime = new TimeOnly(9, 0), EndTime = new TimeOnly(13, 0) });
            db.WorkingHours.Add(new WorkingHours { Doctor = doctor, Clinic = clinic, DayOfWeek = day, StartTime = new TimeOnly(16, 0), EndTime = new TimeOnly(20, 0) });
        }

        // ── Lunch break (daily, 13:00–16:00 handled by split above; add explicit break record) ──
        foreach (var day in workDays)
        {
            db.Breaks.Add(new Break { Doctor = doctor, Clinic = clinic, DayOfWeek = day, StartTime = new TimeOnly(13, 0), EndTime = new TimeOnly(16, 0), Reason = "Lunch Break" });
        }

        // ── Slot Settings ──────────────────────────────────
        db.AppointmentSlotSettings.Add(new AppointmentSlotSettings { Doctor = doctor, Clinic = clinic, SlotIntervalMinutes = 30, MaxAppointmentsPerSlot = 1 });

        // ── FAQs ───────────────────────────────────────────
        db.Faqs.AddRange(
            new Faq { Question = "How do I book an appointment?", Answer = "Click the 'Book Appointment' button on any page and follow the steps. You'll receive a booking reference instantly.", Category = "Booking", SortOrder = 0, IsActive = true },
            new Faq { Question = "Can I cancel or reschedule?", Answer = "Yes. Use your booking reference on the booking confirmation page to cancel or reschedule up to 2 hours before your appointment.", Category = "Booking", SortOrder = 1, IsActive = true },
            new Faq { Question = "What should I bring to my appointment?", Answer = "Bring a valid ID, any previous test results or medical reports, and a list of current medications.", Category = "General", SortOrder = 2, IsActive = true },
            new Faq { Question = "Do you accept health insurance?", Answer = "Please call the clinic directly to confirm your insurance coverage before booking.", Category = "Payment", SortOrder = 3, IsActive = true }
        );

        // ── Reviews ───────────────────────────────────────
        db.Reviews.AddRange(
            new Review { Doctor = doctor, Rating = 5, Comment = "Dr. Ahmed takes the time to truly listen. I never feel rushed during my appointments, and he explains my treatments in a way that makes complete sense.", IsApproved = true, IsFeatured = true, CreatedAt = DateTime.UtcNow.AddDays(-30), Source = 0 },
            new Review { Doctor = doctor, Rating = 5, Comment = "Finding a reliable internal medicine doctor was stressful until I visited this clinic. The staff is warm, and Dr. Kamel's diagnoses have been spot on.", IsApproved = true, IsFeatured = true, CreatedAt = DateTime.UtcNow.AddDays(-20), Source = 0 },
            new Review { Doctor = doctor, Rating = 5, Comment = "The online consultation option is a lifesaver for busy weeks. I get the same level of attention and care without having to leave my office.", IsApproved = true, IsFeatured = true, CreatedAt = DateTime.UtcNow.AddDays(-10), Source = 0 }
        );

        // ── Demo Patients ──────────────────────────────────
        var patient1 = new Patient { FullName = "Sarah Mohamed", Phone = "+201011112222", Email = "sarah@example.com", Gender = Gender.Female, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
        var patient2 = new Patient { FullName = "Omar Tarek", Phone = "+201033334444", Email = "omar@example.com", Gender = Gender.Male, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
        var patient3 = new Patient { FullName = "Laila Khaled", Phone = "+201055556666", Gender = Gender.Female, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
        db.Patients.AddRange(patient1, patient2, patient3);

        await db.SaveChangesAsync();

        // ── Demo Appointments (after SaveChanges to have real IDs) ──
        var today = DateOnly.FromDateTime(DateTime.Today);
        var appts = new List<Appointment>
        {
            new() { BookingReference = "APT-DEMO-000001", Patient = patient1, Doctor = doctor, Clinic = clinic, Service = svcCheckup, AppointmentDate = today, StartTime = new TimeOnly(9,0), EndTime = new TimeOnly(9,30), Status = AppointmentStatus.Confirmed, Source = BookingSource.Website, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new() { BookingReference = "APT-DEMO-000002", Patient = patient2, Doctor = doctor, Clinic = clinic, Service = svcDiabetes, AppointmentDate = today, StartTime = new TimeOnly(9,30), EndTime = new TimeOnly(10,15), Status = AppointmentStatus.Pending, Source = BookingSource.Website, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new() { BookingReference = "APT-DEMO-000003", Patient = patient3, Doctor = doctor, Clinic = clinic, Service = svcHypertension, AppointmentDate = today.AddDays(1), StartTime = new TimeOnly(10,0), EndTime = new TimeOnly(10,30), Status = AppointmentStatus.Pending, Source = BookingSource.WhatsApp, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new() { BookingReference = "APT-DEMO-000004", Patient = patient1, Doctor = doctor, Clinic = clinic, Service = svcChronic, AppointmentDate = today.AddDays(-3), StartTime = new TimeOnly(16,0), EndTime = new TimeOnly(17,0), Status = AppointmentStatus.Completed, Source = BookingSource.Website, CreatedAt = DateTime.UtcNow.AddDays(-4), UpdatedAt = DateTime.UtcNow.AddDays(-3) },
            new() { BookingReference = "APT-DEMO-000005", Patient = patient2, Doctor = doctor, Clinic = clinic, Service = svcOnline, AppointmentDate = today.AddDays(-1), StartTime = new TimeOnly(12,0), EndTime = new TimeOnly(12,20), Status = AppointmentStatus.Cancelled, CancelledReason = "Patient request", Source = BookingSource.Website, CreatedAt = DateTime.UtcNow.AddDays(-2), UpdatedAt = DateTime.UtcNow.AddDays(-1) },
        };
        db.Appointments.AddRange(appts);

        // ── Demo Users ────────────────────────────────────
        var ownerRole        = await db.Roles.IgnoreQueryFilters().FirstAsync(r => r.Name == RoleNames.Owner);
        var receptionistRole = await db.Roles.IgnoreQueryFilters().FirstAsync(r => r.Name == RoleNames.Receptionist);
        var doctorRole       = await db.Roles.IgnoreQueryFilters().FirstAsync(r => r.Name == RoleNames.Doctor);

        db.Users.AddRange(
            new User { FullName = "Clinic Owner", Email = "owner@clinic.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@1234"), RoleId = ownerRole.RoleId, IsActive = true, CreatedAt = DateTime.UtcNow },
            new User { FullName = "Clinic Receptionist", Email = "receptionist@clinic.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@1234"), RoleId = receptionistRole.RoleId, ClinicId = clinic.ClinicId, IsActive = true, CreatedAt = DateTime.UtcNow },
            new User { FullName = "Dr. Ahmed Kamel", Email = "doctor@clinic.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@1234"), RoleId = doctorRole.RoleId, DoctorId = doctor.DoctorId, IsActive = true, CreatedAt = DateTime.UtcNow }
        );

        await db.SaveChangesAsync();
    }
}
