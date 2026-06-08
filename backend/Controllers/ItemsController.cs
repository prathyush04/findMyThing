using System.Security.Claims;
using FindMyThing.Api.Data;
using FindMyThing.Api.DTOs;
using FindMyThing.Api.Models;
using FindMyThing.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FindMyThing.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ItemsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ICloudinaryService _cloudinaryService;

        public ItemsController(ApplicationDbContext context, ICloudinaryService cloudinaryService)
        {
            _context = context;
            _cloudinaryService = cloudinaryService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ItemResponseDto>>> GetItems([FromQuery] string? type, [FromQuery] string? category, [FromQuery] string? status)
        {
            var query = _context.Items.Include(i => i.User).AsQueryable();

            if (!string.IsNullOrEmpty(type))
            {
                query = query.Where(i => i.Type == type);
            }

            if (!string.IsNullOrEmpty(category))
            {
                query = query.Where(i => i.Category == category);
            }

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(i => i.Status == status);
            }

            var items = await query.OrderByDescending(i => i.CreatedAt).Select(i => new ItemResponseDto
            {
                Id = i.Id,
                Title = i.Title,
                Description = i.Description,
                Category = i.Category,
                LocationFoundOrLost = i.LocationFoundOrLost,
                DateFoundOrLost = i.DateFoundOrLost,
                ImageUrl = i.ImageUrl,
                Type = i.Type,
                Status = i.Status,
                UserId = i.UserId,
                Username = i.User.Username,
                CreatedAt = i.CreatedAt
            }).ToListAsync();

            return Ok(items);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ItemResponseDto>> GetItem(int id)
        {
            var item = await _context.Items.Include(i => i.User).FirstOrDefaultAsync(i => i.Id == id);

            if (item == null)
            {
                return NotFound();
            }

            return Ok(new ItemResponseDto
            {
                Id = item.Id,
                Title = item.Title,
                Description = item.Description,
                Category = item.Category,
                LocationFoundOrLost = item.LocationFoundOrLost,
                DateFoundOrLost = item.DateFoundOrLost,
                ImageUrl = item.ImageUrl,
                Type = item.Type,
                Status = item.Status,
                UserId = item.UserId,
                Username = item.User.Username,
                CreatedAt = item.CreatedAt
            });
        }

        [Authorize]
        [HttpPost]
        public async Task<ActionResult<ItemResponseDto>> CreateItem([FromForm] ItemCreateDto request)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId))
            {
                return Unauthorized();
            }

            string? imageUrl = null;
            if (request.Image != null)
            {
                imageUrl = await _cloudinaryService.UploadImageAsync(request.Image);
            }

            var item = new Item
            {
                Title = request.Title,
                Description = request.Description,
                Category = request.Category,
                LocationFoundOrLost = request.LocationFoundOrLost,
                DateFoundOrLost = request.DateFoundOrLost,
                Type = request.Type,
                ImageUrl = imageUrl,
                UserId = userId,
                Status = "Open"
            };

            _context.Items.Add(item);
            await _context.SaveChangesAsync();

            var user = await _context.Users.FindAsync(userId);

            return CreatedAtAction(nameof(GetItem), new { id = item.Id }, new ItemResponseDto
            {
                Id = item.Id,
                Title = item.Title,
                Description = item.Description,
                Category = item.Category,
                LocationFoundOrLost = item.LocationFoundOrLost,
                DateFoundOrLost = item.DateFoundOrLost,
                ImageUrl = item.ImageUrl,
                Type = item.Type,
                Status = item.Status,
                UserId = item.UserId,
                Username = user!.Username,
                CreatedAt = item.CreatedAt
            });
        }

        [Authorize]
        [HttpPut("{id}/returned")]
        public async Task<IActionResult> MarkAsReturned(int id)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var item = await _context.Items.FindAsync(id);
            if (item == null) return NotFound();

            if (item.UserId != userId) return Forbid("Only the founder can mark this item as returned.");
            if (item.Status != "Pending Handover") return BadRequest("Item must be pending handover to be returned.");

            item.Status = "Returned";
            await _context.SaveChangesAsync();

            return Ok(new { message = "Item marked as successfully returned." });
        }
    }
}
