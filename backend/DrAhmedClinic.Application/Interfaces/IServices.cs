using DrAhmedClinic.Application.DTOs;

namespace DrAhmedClinic.Application.Interfaces;

public interface IClinicService
{
    Task<IEnumerable<ClinicDto>> GetAllAsync();
    Task<ClinicDto?> GetBySlugAsync(string slug);
}

public interface IDoctorService
{
    Task<IEnumerable<DoctorListDto>> GetAllAsync(int? clinicId = null);
    Task<DoctorDetailDto?> GetBySlugAsync(string slug);
}

public interface IServiceService
{
    Task<IEnumerable<ServiceListDto>> GetAllAsync(int? categoryId = null, int? doctorId = null);
    Task<ServiceDetailDto?> GetBySlugAsync(string slug);
}

public interface IReviewService
{
    Task<IEnumerable<ReviewDto>> GetFeaturedAsync(int? doctorId = null);
}

public interface IFaqService
{
    Task<IEnumerable<FaqDto>> GetAllAsync(string? category = null);
}

public interface IAvailabilityService
{
    Task<IEnumerable<TimeSlotDto>> GetAvailableSlotsAsync(int doctorId, int clinicId, int serviceId, DateOnly date);
}

public interface IAppointmentService
{
    Task<AppointmentConfirmationDto> CreateAsync(CreateAppointmentRequest request);
    Task<AppointmentConfirmationDto?> GetByReferenceAsync(string reference);
    Task CancelAsync(int appointmentId, int? userId, string? reason);
    Task<AppointmentConfirmationDto> RescheduleAsync(int appointmentId, int? userId, RescheduleAppointmentRequest request);

    // Dashboard
    Task<DashboardSummaryDto> GetDashboardSummaryAsync(int? clinicId, int? doctorId);
    Task<IEnumerable<AppointmentListItemDto>> GetListAsync(int? clinicId, int? doctorId, DateOnly? date, string? status, int page, int pageSize);
    Task ConfirmAsync(int appointmentId, int userId);
    Task CompleteAsync(int appointmentId, int userId);
}

public interface IPatientService
{
    Task<IEnumerable<PatientListDto>> GetListAsync(int? clinicId, int? doctorId, int page, int pageSize);
    Task<PatientDetailDto?> GetByIdAsync(int patientId, int? clinicId, int? doctorId);
    Task UpdateNotesAsync(int patientId, string? notes);
}

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
}
