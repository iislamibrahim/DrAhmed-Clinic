using DrAhmedClinic.Application.DTOs;
using DrAhmedClinic.Application.Interfaces;
using DrAhmedClinic.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DrAhmedClinic.Api.Controllers;

[ApiController]
[Route("api/availability")]
public class AvailabilityController(IAvailabilityService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(
        [FromQuery] int doctorId,
        [FromQuery] int clinicId,
        [FromQuery] int serviceId,
        [FromQuery] DateOnly date)
        => Ok(await svc.GetAvailableSlotsAsync(doctorId, clinicId, serviceId, date));
}

[ApiController]
[Route("api/appointments")]
public class AppointmentsController(IAppointmentService svc) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAppointmentRequest req)
    {
        try
        {
            var result = await svc.CreateAsync(req);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpGet("reference/{reference}")]
    public async Task<IActionResult> GetByReference(string reference)
    {
        var dto = await svc.GetByReferenceAsync(reference);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpPut("{id}/cancel")]
    public async Task<IActionResult> Cancel(int id, [FromBody] CancelAppointmentRequest req)
    {
        var userId = GetUserId();
        try
        {
            await svc.CancelAsync(id, userId, req.Reason);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpPut("{id}/reschedule")]
    [Authorize]
    public async Task<IActionResult> Reschedule(int id, [FromBody] RescheduleAppointmentRequest req)
    {
        var userId = GetUserId();
        try
        {
            var result = await svc.RescheduleAsync(id, userId, req);
            return Ok(result);
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpPut("{id}/confirm")]
    [Authorize(Roles = "Owner,Admin,Receptionist")]
    public async Task<IActionResult> Confirm(int id)
    {
        await svc.ConfirmAsync(id, GetUserId()!.Value);
        return NoContent();
    }

    [HttpPut("{id}/complete")]
    [Authorize(Roles = "Owner,Admin,Doctor,Receptionist")]
    public async Task<IActionResult> Complete(int id)
    {
        await svc.CompleteAsync(id, GetUserId()!.Value);
        return NoContent();
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetList(
        [FromQuery] int? clinicId,
        [FromQuery] int? doctorId,
        [FromQuery] DateOnly? date,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        // Doctors and Receptionists can only see their own scope
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        if (role == RoleNames.Doctor)
            doctorId = int.Parse(User.FindFirst("doctorId")?.Value ?? "0");
        if (role == RoleNames.Receptionist)
            clinicId = int.Parse(User.FindFirst("clinicId")?.Value ?? "0");

        return Ok(await svc.GetListAsync(clinicId, doctorId, date, status, page, pageSize));
    }

    private int? GetUserId()
    {
        var raw = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
               ?? User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value;
        return raw is not null && int.TryParse(raw, out var id) ? id : null;
    }
}

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController(IAppointmentService svc) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        int? clinicId = role == RoleNames.Receptionist
            ? ParseClaim("clinicId") : null;
        int? doctorId = role == RoleNames.Doctor
            ? ParseClaim("doctorId") : null;

        return Ok(await svc.GetDashboardSummaryAsync(clinicId, doctorId));
    }

    private int? ParseClaim(string key)
    {
        var v = User.FindFirst(key)?.Value;
        return v is not null && int.TryParse(v, out var i) ? i : null;
    }
}

[ApiController]
[Route("api/patients")]
[Authorize]
public class PatientsController(IPatientService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetList(
        [FromQuery] int? clinicId,
        [FromQuery] int? doctorId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        if (role == RoleNames.Doctor)
            doctorId = ParseClaim("doctorId");
        if (role == RoleNames.Receptionist)
            clinicId = ParseClaim("clinicId");

        return Ok(await svc.GetListAsync(clinicId, doctorId, page, pageSize));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        int? clinicId = role == RoleNames.Receptionist ? ParseClaim("clinicId") : null;
        int? doctorId = role == RoleNames.Doctor ? ParseClaim("doctorId") : null;

        var dto = await svc.GetByIdAsync(id, clinicId, doctorId);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpPatch("{id}/notes")]
    public async Task<IActionResult> UpdateNotes(int id, [FromBody] UpdatePatientNotesRequest req)
    {
        try { await svc.UpdateNotesAsync(id, req.Notes); return NoContent(); }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    private int? ParseClaim(string key)
    {
        var v = User.FindFirst(key)?.Value;
        return v is not null && int.TryParse(v, out var i) ? i : null;
    }
}

[ApiController]
[Route("api/auth")]
public class AuthController(IAuthService svc) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var result = await svc.LoginAsync(req);
        return result is null
            ? Unauthorized(new { message = "Invalid email or password" })
            : Ok(result);
    }
}
