/* =====================================================================
   DR. AHMED CLINIC SYSTEM — FULL DATABASE SCHEMA (SQL Server / EF Core)
   =====================================================================
   Design notes:
   - Supports multi-clinic, multi-doctor from day one (even if v1 launches
     with a single doctor/clinic) so you never have to re-architect.
   - Split into PHASES. Phase 1-3 = MVP booking site + dashboard.
     Phase 4+ = payments, CMS, SEO, medical records (bigger privacy/
     compliance surface — build only when a real client needs it).
   - All PKs are INT IDENTITY for simplicity; swap to UNIQUEIDENTIFIER
     if you need globally-unique IDs across future multi-tenant clients.
   - Soft-delete via IsActive/IsDeleted flags, not hard deletes, so
     appointment history and audit trails stay intact.
   ===================================================================== */

/* =====================================================================
   PHASE 1 — CORE DIRECTORY (Clinics, Doctors, Services)
   ===================================================================== */

CREATE TABLE Clinics (
    ClinicId        INT IDENTITY PRIMARY KEY,
    Name            NVARCHAR(150)   NOT NULL,
    Slug            NVARCHAR(150)   NOT NULL UNIQUE,
    AddressLine     NVARCHAR(300)   NOT NULL,
    City            NVARCHAR(100)   NOT NULL,
    Governorate     NVARCHAR(100)   NULL,
    Latitude        DECIMAL(9,6)    NULL,
    Longitude       DECIMAL(9,6)    NULL,
    Phone           NVARCHAR(30)    NULL,
    WhatsAppNumber  NVARCHAR(30)    NULL,
    Email           NVARCHAR(150)   NULL,
    LogoUrl         NVARCHAR(500)   NULL,
    IsActive        BIT             NOT NULL DEFAULT 1,
    CreatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Doctors (
    DoctorId            INT IDENTITY PRIMARY KEY,
    FullName            NVARCHAR(150)   NOT NULL,
    Slug                NVARCHAR(150)   NOT NULL UNIQUE,
    PhotoUrl            NVARCHAR(500)   NULL,
    Specialization      NVARCHAR(150)   NOT NULL,
    Bio                 NVARCHAR(MAX)   NULL,
    YearsOfExperience   INT             NULL,
    DefaultConsultationFee DECIMAL(10,2) NULL,
    IsActive            BIT             NOT NULL DEFAULT 1,
    CreatedAt           DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt           DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE DoctorQualifications (
    Id          INT IDENTITY PRIMARY KEY,
    DoctorId    INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId) ON DELETE CASCADE,
    Title       NVARCHAR(200) NOT NULL,   -- e.g. "MBBCh, Cairo University"
    Institution NVARCHAR(200) NULL,
    YearObtained INT NULL,
    SortOrder   INT NOT NULL DEFAULT 0
);

CREATE TABLE DoctorCertifications (
    Id              INT IDENTITY PRIMARY KEY,
    DoctorId        INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId) ON DELETE CASCADE,
    Name            NVARCHAR(200) NOT NULL,
    IssuedBy        NVARCHAR(200) NULL,
    YearIssued      INT NULL,
    CertificateUrl  NVARCHAR(500) NULL,
    SortOrder       INT NOT NULL DEFAULT 0
);

CREATE TABLE DoctorLanguages (
    Id           INT IDENTITY PRIMARY KEY,
    DoctorId     INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId) ON DELETE CASCADE,
    LanguageName NVARCHAR(50) NOT NULL
);

CREATE TABLE DoctorExpertiseAreas (
    Id          INT IDENTITY PRIMARY KEY,
    DoctorId    INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId) ON DELETE CASCADE,
    AreaName    NVARCHAR(150) NOT NULL,
    SortOrder   INT NOT NULL DEFAULT 0
);

CREATE TABLE DoctorSocialMedia (
    Id          INT IDENTITY PRIMARY KEY,
    DoctorId    INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId) ON DELETE CASCADE,
    Platform    NVARCHAR(50) NOT NULL,   -- Facebook, Instagram, LinkedIn, TikTok...
    Url         NVARCHAR(500) NOT NULL
);

-- Which doctor practices at which clinic(s), with optional fee override
CREATE TABLE DoctorClinics (
    Id                      INT IDENTITY PRIMARY KEY,
    DoctorId                INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    ClinicId                INT NOT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    ConsultationFeeOverride DECIMAL(10,2) NULL,
    IsPrimary               BIT NOT NULL DEFAULT 0,
    CONSTRAINT UQ_DoctorClinic UNIQUE (DoctorId, ClinicId)
);

CREATE TABLE ServiceCategories (
    ServiceCategoryId INT IDENTITY PRIMARY KEY,
    Name              NVARCHAR(100) NOT NULL,
    Slug              NVARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE Services (
    ServiceId       INT IDENTITY PRIMARY KEY,
    ServiceCategoryId INT NULL FOREIGN KEY REFERENCES ServiceCategories(ServiceCategoryId),
    Name            NVARCHAR(150) NOT NULL,
    Slug            NVARCHAR(150) NOT NULL UNIQUE,
    Description     NVARCHAR(MAX) NULL,
    DurationMinutes INT NOT NULL,
    BasePrice       DECIMAL(10,2) NOT NULL,
    ImageUrl        NVARCHAR(500) NULL,
    IsActive        BIT NOT NULL DEFAULT 1,
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE ServiceBenefits (
    Id         INT IDENTITY PRIMARY KEY,
    ServiceId  INT NOT NULL FOREIGN KEY REFERENCES Services(ServiceId) ON DELETE CASCADE,
    BenefitText NVARCHAR(300) NOT NULL,
    SortOrder  INT NOT NULL DEFAULT 0
);

CREATE TABLE ServicePreparationInstructions (
    Id              INT IDENTITY PRIMARY KEY,
    ServiceId       INT NOT NULL FOREIGN KEY REFERENCES Services(ServiceId) ON DELETE CASCADE,
    InstructionText NVARCHAR(300) NOT NULL,
    SortOrder       INT NOT NULL DEFAULT 0
);

CREATE TABLE ServiceFAQs (
    Id         INT IDENTITY PRIMARY KEY,
    ServiceId  INT NOT NULL FOREIGN KEY REFERENCES Services(ServiceId) ON DELETE CASCADE,
    Question   NVARCHAR(300) NOT NULL,
    Answer     NVARCHAR(MAX) NOT NULL,
    SortOrder  INT NOT NULL DEFAULT 0
);

-- Which doctor offers which service, with optional price/duration override
CREATE TABLE DoctorServices (
    Id                      INT IDENTITY PRIMARY KEY,
    DoctorId                INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    ServiceId               INT NOT NULL FOREIGN KEY REFERENCES Services(ServiceId),
    PriceOverride           DECIMAL(10,2) NULL,
    DurationOverrideMinutes INT NULL,
    IsActive                BIT NOT NULL DEFAULT 1,
    CONSTRAINT UQ_DoctorService UNIQUE (DoctorId, ServiceId)
);

/* =====================================================================
   PHASE 2 — SCHEDULING (Working hours, breaks, holidays, slots)
   ===================================================================== */

-- Recurring weekly availability per doctor per clinic
CREATE TABLE WorkingHours (
    Id          INT IDENTITY PRIMARY KEY,
    DoctorId    INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    ClinicId    INT NOT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    DayOfWeek   TINYINT NOT NULL,       -- 0=Sunday ... 6=Saturday
    StartTime   TIME NOT NULL,
    EndTime     TIME NOT NULL,
    CONSTRAINT CHK_WorkingHours_Time CHECK (EndTime > StartTime)
);

-- Recurring or one-off breaks (lunch, prayer time, etc.)
CREATE TABLE Breaks (
    Id          INT IDENTITY PRIMARY KEY,
    DoctorId    INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    ClinicId    INT NOT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    DayOfWeek   TINYINT NULL,           -- NULL if SpecificDate is used instead
    SpecificDate DATE NULL,
    StartTime   TIME NOT NULL,
    EndTime     TIME NOT NULL,
    Reason      NVARCHAR(150) NULL
);

-- Holidays / days off — can be clinic-wide or doctor-specific
CREATE TABLE Holidays (
    Id                INT IDENTITY PRIMARY KEY,
    ClinicId          INT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    DoctorId          INT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    HolidayDate       DATE NOT NULL,
    Reason            NVARCHAR(150) NULL,
    IsRecurringYearly BIT NOT NULL DEFAULT 0
);

-- Slot generation rules (interval length + capacity per slot)
CREATE TABLE AppointmentSlotSettings (
    Id                    INT IDENTITY PRIMARY KEY,
    DoctorId              INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    ClinicId              INT NOT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    ServiceId             INT NULL FOREIGN KEY REFERENCES Services(ServiceId), -- NULL = applies to all services
    SlotIntervalMinutes   INT NOT NULL DEFAULT 30,
    MaxAppointmentsPerSlot INT NOT NULL DEFAULT 1
);

/* =====================================================================
   PHASE 2 — PATIENTS & APPOINTMENTS (the core booking flow)
   ===================================================================== */

CREATE TABLE Patients (
    PatientId   INT IDENTITY PRIMARY KEY,
    FullName    NVARCHAR(150) NOT NULL,
    Phone       NVARCHAR(30)  NOT NULL,
    Email       NVARCHAR(150) NULL,
    DateOfBirth DATE NULL,
    Gender      TINYINT NULL,          -- 0=Female, 1=Male, 2=Other
    Notes       NVARCHAR(MAX) NULL,
    CreatedAt   DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt   DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Patient_Phone UNIQUE (Phone)
);

CREATE TABLE Appointments (
    AppointmentId       INT IDENTITY PRIMARY KEY,
    BookingReference     NVARCHAR(20)  NOT NULL UNIQUE,  -- e.g. "APT-2026-000482"
    PatientId            INT NOT NULL FOREIGN KEY REFERENCES Patients(PatientId),
    DoctorId              INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    ClinicId               INT NOT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    ServiceId               INT NOT NULL FOREIGN KEY REFERENCES Services(ServiceId),
    AppointmentDate         DATE NOT NULL,
    StartTime               TIME NOT NULL,
    EndTime                 TIME NOT NULL,
    Status                  TINYINT NOT NULL DEFAULT 0,
        -- 0=Pending, 1=Confirmed, 2=Completed, 3=Cancelled, 4=Rescheduled, 5=NoShow
    Source                  TINYINT NOT NULL DEFAULT 0,
        -- 0=Website, 1=WhatsApp, 2=Phone, 3=AdminPanel
    Notes                   NVARCHAR(MAX) NULL,
    CancelledReason          NVARCHAR(300) NULL,
    RescheduledFromAppointmentId INT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    CreatedAt                DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt                DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CHK_Appointment_Time CHECK (EndTime > StartTime)
);

-- Fast lookups for "is this slot taken" checks and calendar views
CREATE INDEX IX_Appointments_DoctorDate ON Appointments (DoctorId, AppointmentDate, StartTime);
CREATE INDEX IX_Appointments_ClinicDate ON Appointments (ClinicId, AppointmentDate);
CREATE INDEX IX_Appointments_PatientId ON Appointments (PatientId);
CREATE INDEX IX_Appointments_Status ON Appointments (Status);

CREATE TABLE AppointmentStatusHistory (
    Id              INT IDENTITY PRIMARY KEY,
    AppointmentId   INT NOT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId) ON DELETE CASCADE,
    OldStatus       TINYINT NULL,
    NewStatus       TINYINT NOT NULL,
    ChangedByUserId INT NULL,           -- FK to Users, added after Users table below
    Note            NVARCHAR(300) NULL,
    ChangedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

/* =====================================================================
   PHASE 3 — AUTH, ROLES & STAFF (Doctor Dashboard access control)
   ===================================================================== */

CREATE TABLE Roles (
    RoleId   INT IDENTITY PRIMARY KEY,
    Name     NVARCHAR(50) NOT NULL UNIQUE   -- Owner, Admin, Receptionist, Doctor
);

CREATE TABLE Users (
    UserId       INT IDENTITY PRIMARY KEY,
    FullName     NVARCHAR(150) NOT NULL,
    Email        NVARCHAR(150) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(300) NOT NULL,
    PhoneNumber  NVARCHAR(30) NULL,
    RoleId       INT NOT NULL FOREIGN KEY REFERENCES Roles(RoleId),
    DoctorId     INT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),   -- set when RoleId = Doctor
    ClinicId     INT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),   -- set for Receptionist assigned to one clinic
    IsActive     BIT NOT NULL DEFAULT 1,
    LastLoginAt  DATETIME2 NULL,
    CreatedAt    DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

ALTER TABLE AppointmentStatusHistory
    ADD CONSTRAINT FK_StatusHistory_User FOREIGN KEY (ChangedByUserId) REFERENCES Users(UserId);

CREATE TABLE PasswordResetTokens (
    Id         INT IDENTITY PRIMARY KEY,
    UserId     INT NOT NULL FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    Token      NVARCHAR(200) NOT NULL,
    ExpiresAt  DATETIME2 NOT NULL,
    IsUsed     BIT NOT NULL DEFAULT 0,
    CreatedAt  DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE AuditLogs (
    Id          INT IDENTITY PRIMARY KEY,
    UserId      INT NULL FOREIGN KEY REFERENCES Users(UserId),
    Action      NVARCHAR(100) NOT NULL,     -- e.g. "Appointment.Cancel"
    EntityName  NVARCHAR(100) NOT NULL,
    EntityId    INT NOT NULL,
    OldValue    NVARCHAR(MAX) NULL,
    NewValue    NVARCHAR(MAX) NULL,
    IPAddress   NVARCHAR(50) NULL,
    CreatedAt   DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

/* =====================================================================
   PHASE 3 — NOTIFICATIONS (WhatsApp / Email / SMS / In-app)
   ===================================================================== */

CREATE TABLE NotificationTemplates (
    Id          INT IDENTITY PRIMARY KEY,
    Code        NVARCHAR(80) NOT NULL UNIQUE,   -- e.g. "BOOKING_CONFIRMED"
    Channel     TINYINT NOT NULL,               -- 0=WhatsApp, 1=Email, 2=SMS, 3=InApp
    Subject     NVARCHAR(200) NULL,             -- for Email
    BodyTemplate NVARCHAR(MAX) NOT NULL,        -- supports {{PatientName}}, {{Date}}, etc.
    IsActive    BIT NOT NULL DEFAULT 1
);

CREATE TABLE Notifications (
    Id                  INT IDENTITY PRIMARY KEY,
    RecipientType        TINYINT NOT NULL,      -- 0=Patient, 1=Doctor, 2=Staff
    RecipientId          INT NOT NULL,
    Channel               TINYINT NOT NULL,      -- 0=WhatsApp, 1=Email, 2=SMS, 3=InApp
    TemplateCode          NVARCHAR(80) NULL FOREIGN KEY REFERENCES NotificationTemplates(Code),
    Message               NVARCHAR(MAX) NOT NULL,
    Status                TINYINT NOT NULL DEFAULT 0,  -- 0=Pending, 1=Sent, 2=Failed
    RelatedAppointmentId  INT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    SentAt                DATETIME2 NULL,
    CreatedAt             DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX IX_Notifications_Related ON Notifications (RelatedAppointmentId);

/* =====================================================================
   PHASE 4 — PAYMENTS (optional/advanced)
   ===================================================================== */

CREATE TABLE Payments (
    PaymentId       INT IDENTITY PRIMARY KEY,
    AppointmentId   INT NOT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    Amount          DECIMAL(10,2) NOT NULL,
    PaymentType     TINYINT NOT NULL,   -- 0=Deposit, 1=FullPayment
    Method          TINYINT NOT NULL,   -- 0=Cash, 1=Card, 2=Wallet, 3=OnlineGateway
    Status          TINYINT NOT NULL DEFAULT 0, -- 0=Pending, 1=Paid, 2=Failed, 3=Refunded
    TransactionRef  NVARCHAR(150) NULL,
    PaidAt          DATETIME2 NULL,
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Invoices (
    InvoiceId       INT IDENTITY PRIMARY KEY,
    AppointmentId   INT NOT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    PatientId       INT NOT NULL FOREIGN KEY REFERENCES Patients(PatientId),
    InvoiceNumber   NVARCHAR(30) NOT NULL UNIQUE,
    Amount          DECIMAL(10,2) NOT NULL,
    TaxAmount       DECIMAL(10,2) NOT NULL DEFAULT 0,
    TotalAmount     DECIMAL(10,2) NOT NULL,
    IssuedAt        DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    PdfUrl          NVARCHAR(500) NULL
);

CREATE TABLE RefundRequests (
    Id          INT IDENTITY PRIMARY KEY,
    PaymentId   INT NOT NULL FOREIGN KEY REFERENCES Payments(PaymentId),
    Reason      NVARCHAR(300) NULL,
    Status      TINYINT NOT NULL DEFAULT 0,  -- 0=Requested, 1=Approved, 2=Rejected, 3=Refunded
    RequestedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    ProcessedAt DATETIME2 NULL
);

/* =====================================================================
   PHASE 4 — REVIEWS
   ===================================================================== */

CREATE TABLE Reviews (
    ReviewId        INT IDENTITY PRIMARY KEY,
    PatientId       INT NULL FOREIGN KEY REFERENCES Patients(PatientId),
    DoctorId        INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    ClinicId        INT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    AppointmentId   INT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    Rating          TINYINT NOT NULL,   -- 1-5
    Comment         NVARCHAR(1000) NULL,
    Source          TINYINT NOT NULL DEFAULT 0, -- 0=Website, 1=Google
    IsApproved      BIT NOT NULL DEFAULT 0,
    IsFeatured      BIT NOT NULL DEFAULT 0,
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CHK_Review_Rating CHECK (Rating BETWEEN 1 AND 5)
);

CREATE TABLE GoogleReviewsSync (
    Id              INT IDENTITY PRIMARY KEY,
    ClinicId        INT NOT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    GooglePlaceId   NVARCHAR(150) NOT NULL,
    AverageRating   DECIMAL(2,1) NULL,
    TotalReviews    INT NULL,
    LastSyncedAt    DATETIME2 NULL
);

/* =====================================================================
   PHASE 4 — CMS (editable site content, no-code updates)
   ===================================================================== */

CREATE TABLE SiteSettings (
    Id          INT IDENTITY PRIMARY KEY,
    SettingKey  NVARCHAR(100) NOT NULL UNIQUE,   -- e.g. "brand.primary_color"
    Value       NVARCHAR(MAX) NULL,
    ValueType   TINYINT NOT NULL,   -- 0=Text, 1=Image, 2=Color, 3=JSON
    SettingGroup NVARCHAR(50) NOT NULL   -- Branding, Contact, Hours, Social
);

CREATE TABLE MediaLibrary (
    Id              INT IDENTITY PRIMARY KEY,
    FileName        NVARCHAR(255) NOT NULL,
    Url             NVARCHAR(500) NOT NULL,
    AltText         NVARCHAR(200) NULL,
    UploadedByUserId INT NULL FOREIGN KEY REFERENCES Users(UserId),
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE SocialMediaLinks (
    Id       INT IDENTITY PRIMARY KEY,
    Platform NVARCHAR(50) NOT NULL,
    Url      NVARCHAR(500) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1
);

CREATE TABLE FAQs (
    Id        INT IDENTITY PRIMARY KEY,
    Question  NVARCHAR(300) NOT NULL,
    Answer    NVARCHAR(MAX) NOT NULL,
    Category  NVARCHAR(50) NOT NULL DEFAULT 'General',  -- General, Booking, Payment
    SortOrder INT NOT NULL DEFAULT 0,
    IsActive  BIT NOT NULL DEFAULT 1
);

/* =====================================================================
   PHASE 4 — SEO
   ===================================================================== */

CREATE TABLE PageSEO (
    Id              INT IDENTITY PRIMARY KEY,
    PageType        NVARCHAR(50) NOT NULL,   -- Home, Doctor, Service, Location
    PageReferenceId INT NULL,                -- e.g. ServiceId or ClinicId
    MetaTitle       NVARCHAR(150) NULL,
    MetaDescription NVARCHAR(300) NULL,
    OGImageUrl      NVARCHAR(500) NULL,
    CanonicalUrl    NVARCHAR(300) NULL,
    SchemaMarkupJson NVARCHAR(MAX) NULL
);

CREATE TABLE LocationPages (
    Id              INT IDENTITY PRIMARY KEY,
    ClinicId        INT NOT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    Title           NVARCHAR(150) NOT NULL,   -- e.g. "Best Dermatologist in Dokki"
    Slug            NVARCHAR(150) NOT NULL UNIQUE,
    Content         NVARCHAR(MAX) NULL,
    MetaTitle       NVARCHAR(150) NULL,
    MetaDescription NVARCHAR(300) NULL
);

/* =====================================================================
   PHASE 5 — ANALYTICS (cached daily snapshots for dashboard speed)
   Real-time numbers can be computed via views; this table caches
   history so charts don't re-scan Appointments every page load.
   ===================================================================== */

CREATE TABLE DailyStatsSnapshot (
    Id                  INT IDENTITY PRIMARY KEY,
    SnapshotDate        DATE NOT NULL,
    ClinicId            INT NULL FOREIGN KEY REFERENCES Clinics(ClinicId),
    DoctorId            INT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    TotalAppointments   INT NOT NULL DEFAULT 0,
    NewPatients         INT NOT NULL DEFAULT 0,
    CompletedAppointments INT NOT NULL DEFAULT 0,
    CancelledAppointments INT NOT NULL DEFAULT 0,
    Revenue             DECIMAL(12,2) NOT NULL DEFAULT 0,
    CONSTRAINT UQ_DailyStats UNIQUE (SnapshotDate, ClinicId, DoctorId)
);

/* =====================================================================
   PHASE 6 — MEDICAL RECORDS (build only when a real client requires it)
   Bigger privacy/compliance surface: encrypt at rest, restrict access
   by role, log every read via AuditLogs, consider field-level
   encryption for NoteText / MedicationDetailsJson.
   ===================================================================== */

CREATE TABLE MedicalNotes (
    Id              INT IDENTITY PRIMARY KEY,
    PatientId       INT NOT NULL FOREIGN KEY REFERENCES Patients(PatientId),
    DoctorId        INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    AppointmentId   INT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    NoteText        NVARCHAR(MAX) NOT NULL,
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE PatientDocuments (
    Id              INT IDENTITY PRIMARY KEY,
    PatientId       INT NOT NULL FOREIGN KEY REFERENCES Patients(PatientId),
    AppointmentId   INT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    FileUrl         NVARCHAR(500) NOT NULL,
    FileType        NVARCHAR(50) NULL,
    UploadedByUserId INT NULL FOREIGN KEY REFERENCES Users(UserId),
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Prescriptions (
    Id                     INT IDENTITY PRIMARY KEY,
    PatientId              INT NOT NULL FOREIGN KEY REFERENCES Patients(PatientId),
    DoctorId               INT NOT NULL FOREIGN KEY REFERENCES Doctors(DoctorId),
    AppointmentId          INT NULL FOREIGN KEY REFERENCES Appointments(AppointmentId),
    MedicationDetailsJson  NVARCHAR(MAX) NOT NULL,
    IssuedAt               DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

/* =====================================================================
   SEED DATA — Roles (required for auth to function)
   ===================================================================== */
INSERT INTO Roles (Name) VALUES ('Owner'), ('Admin'), ('Receptionist'), ('Doctor');
