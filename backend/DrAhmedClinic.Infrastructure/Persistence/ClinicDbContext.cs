using DrAhmedClinic.Domain.Entities;
using DrAhmedClinic.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace DrAhmedClinic.Infrastructure.Persistence;

public class ClinicDbContext(DbContextOptions<ClinicDbContext> options) : DbContext(options)
{
    // Phase 1
    public DbSet<Clinic> Clinics => Set<Clinic>();
    public DbSet<Doctor> Doctors => Set<Doctor>();
    public DbSet<DoctorQualification> DoctorQualifications => Set<DoctorQualification>();
    public DbSet<DoctorCertification> DoctorCertifications => Set<DoctorCertification>();
    public DbSet<DoctorLanguage> DoctorLanguages => Set<DoctorLanguage>();
    public DbSet<DoctorExpertiseArea> DoctorExpertiseAreas => Set<DoctorExpertiseArea>();
    public DbSet<DoctorSocialMedia> DoctorSocialMedia => Set<DoctorSocialMedia>();
    public DbSet<DoctorClinic> DoctorClinics => Set<DoctorClinic>();
    public DbSet<ServiceCategory> ServiceCategories => Set<ServiceCategory>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<ServiceBenefit> ServiceBenefits => Set<ServiceBenefit>();
    public DbSet<ServicePreparationInstruction> ServicePreparationInstructions => Set<ServicePreparationInstruction>();
    public DbSet<ServiceFaq> ServiceFaqs => Set<ServiceFaq>();
    public DbSet<DoctorService> DoctorServices => Set<DoctorService>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Faq> Faqs => Set<Faq>();

    // Phase 2
    public DbSet<WorkingHours> WorkingHours => Set<WorkingHours>();
    public DbSet<Break> Breaks => Set<Break>();
    public DbSet<Holiday> Holidays => Set<Holiday>();
    public DbSet<AppointmentSlotSettings> AppointmentSlotSettings => Set<AppointmentSlotSettings>();
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<AppointmentStatusHistory> AppointmentStatusHistory => Set<AppointmentStatusHistory>();
    public DbSet<Notification> Notifications => Set<Notification>();

    // Phase 3
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<User> Users => Set<User>();
    public DbSet<PasswordResetToken> PasswordResetTokens => Set<PasswordResetToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ClinicDbContext).Assembly);

        // Global query filters for soft-delete
        modelBuilder.Entity<Clinic>().HasQueryFilter(c => c.IsActive);
        modelBuilder.Entity<Doctor>().HasQueryFilter(d => d.IsActive);
        modelBuilder.Entity<Service>().HasQueryFilter(s => s.IsActive);
        modelBuilder.Entity<User>().HasQueryFilter(u => u.IsActive);
        modelBuilder.Entity<DoctorService>().HasQueryFilter(ds => ds.IsActive);

        // Enum conversions
        modelBuilder.Entity<Appointment>()
            .Property(a => a.Status).HasConversion<byte>();
        modelBuilder.Entity<Appointment>()
            .Property(a => a.Source).HasConversion<byte>();
        modelBuilder.Entity<Patient>()
            .Property(p => p.Gender).HasConversion<byte?>();
        modelBuilder.Entity<AppointmentStatusHistory>()
            .Property(h => h.OldStatus).HasConversion<byte?>();
        modelBuilder.Entity<AppointmentStatusHistory>()
            .Property(h => h.NewStatus).HasConversion<byte>();
        modelBuilder.Entity<Notification>()
            .Property(n => n.RecipientType).HasConversion<byte>();
        modelBuilder.Entity<Notification>()
            .Property(n => n.Channel).HasConversion<byte>();
        modelBuilder.Entity<Notification>()
            .Property(n => n.Status).HasConversion<byte>();

        // Indexes on Appointments
        modelBuilder.Entity<Appointment>()
            .HasIndex(a => new { a.DoctorId, a.AppointmentDate, a.StartTime })
            .HasDatabaseName("IX_Appointments_DoctorDate");
        modelBuilder.Entity<Appointment>()
            .HasIndex(a => new { a.ClinicId, a.AppointmentDate })
            .HasDatabaseName("IX_Appointments_ClinicDate");
        modelBuilder.Entity<Appointment>()
            .HasIndex(a => a.PatientId)
            .HasDatabaseName("IX_Appointments_PatientId");
        modelBuilder.Entity<Appointment>()
            .HasIndex(a => a.Status)
            .HasDatabaseName("IX_Appointments_Status");

        // Unique constraints
        modelBuilder.Entity<DoctorClinic>()
            .HasIndex(dc => new { dc.DoctorId, dc.ClinicId }).IsUnique();
        modelBuilder.Entity<DoctorService>()
            .HasIndex(ds => new { ds.DoctorId, ds.ServiceId }).IsUnique();
        modelBuilder.Entity<Patient>()
            .HasIndex(p => p.Phone).IsUnique();
        modelBuilder.Entity<Appointment>()
            .HasIndex(a => a.BookingReference).IsUnique();
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email).IsUnique();
        modelBuilder.Entity<Role>()
            .HasIndex(r => r.Name).IsUnique();

        // Self-referencing Appointment (reschedule)
        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.RescheduledFrom)
            .WithMany()
            .HasForeignKey(a => a.RescheduledFromAppointmentId)
            .OnDelete(DeleteBehavior.Restrict);

        // AppointmentStatusHistory FK to Users (no cascade to avoid cycles)
        modelBuilder.Entity<AppointmentStatusHistory>()
            .HasOne(h => h.ChangedByUser)
            .WithMany()
            .HasForeignKey(h => h.ChangedByUserId)
            .OnDelete(DeleteBehavior.SetNull);

        // Prevent cascade delete cycles on Appointments
        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Doctor).WithMany(d => d.Appointments)
            .HasForeignKey(a => a.DoctorId).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Clinic).WithMany(c => c.Appointments)
            .HasForeignKey(a => a.ClinicId).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Service).WithMany()
            .HasForeignKey(a => a.ServiceId).OnDelete(DeleteBehavior.Restrict);
    }
}
