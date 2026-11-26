using DrAhmedClinic.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace DrAhmedClinic.Api.Controllers;

[ApiController]
[Route("api/clinics")]
public class ClinicsController(IClinicService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await svc.GetAllAsync());

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var dto = await svc.GetBySlugAsync(slug);
        return dto is null ? NotFound() : Ok(dto);
    }
}

[ApiController]
[Route("api/doctors")]
public class DoctorsController(IDoctorService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? clinicId)
        => Ok(await svc.GetAllAsync(clinicId));

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var dto = await svc.GetBySlugAsync(slug);
        return dto is null ? NotFound() : Ok(dto);
    }
}

[ApiController]
[Route("api/services")]
public class ServicesController(IServiceService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? categoryId, [FromQuery] int? doctorId)
        => Ok(await svc.GetAllAsync(categoryId, doctorId));

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var dto = await svc.GetBySlugAsync(slug);
        return dto is null ? NotFound() : Ok(dto);
    }
}

[ApiController]
[Route("api/reviews")]
public class ReviewsController(IReviewService svc) : ControllerBase
{
    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured([FromQuery] int? doctorId)
        => Ok(await svc.GetFeaturedAsync(doctorId));
}

[ApiController]
[Route("api/faqs")]
public class FaqsController(IFaqService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? category)
        => Ok(await svc.GetAllAsync(category));
}
