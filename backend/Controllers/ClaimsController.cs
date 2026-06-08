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
    public class ClaimsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ICloudinaryService _cloudinaryService;

        public ClaimsController(ApplicationDbContext context, ICloudinaryService cloudinaryService)
        {
            _context = context;
            _cloudinaryService = cloudinaryService;
        }

        [Authorize(Roles = "Student")]
        [HttpPost]
        public async Task<ActionResult<ClaimResponseDto>> CreateClaim([FromForm] ClaimCreateDto request)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var item = await _context.Items.FindAsync(request.ItemId);
            if (item == null) return NotFound();
            
            if (item.UserId == userId) return BadRequest("You cannot claim your own item.");

            string? proofUrl = null;
            if (request.ProofImage != null)
            {
                proofUrl = await _cloudinaryService.UploadImageAsync(request.ProofImage);
            }

            if (string.IsNullOrEmpty(proofUrl)) return BadRequest("Proof of ownership is required.");

            var claim = new ClaimRequest
            {
                ItemId = request.ItemId,
                RequesterId = userId,
                Message = request.Message,
                ProofUrl = proofUrl,
                Status = "Pending",
                FullName = request.FullName,
                PhoneNumber = request.PhoneNumber,
                Email = request.Email,
                Address = request.Address
            };

            _context.ClaimRequests.Add(claim);

            // Notify Admins
            string adminMessage = item.Status == "Open" 
                ? (item.Type == "Lost" ? $"A new discovery was submitted for lost item: {item.Title}" : $"A new claim was submitted for item: {item.Title}") 
                : $"[DISPUTE] A new claim/discovery was submitted for an already resolved item: {item.Title}";

            var admins = await _context.Users.Where(u => u.Role == "Admin").ToListAsync();
            foreach (var admin in admins)
            {
                _context.Notifications.Add(new Notification
                {
                    UserId = admin.Id,
                    Message = adminMessage,
                    RelatedItemId = item.Id
                });
            }

            // Notify Founder
            _context.Notifications.Add(new Notification
            {
                UserId = item.UserId,
                Message = item.Type == "Lost" 
                    ? $"Someone reported finding your lost item: {item.Title}"
                    : $"Someone has claimed your found item: {item.Title}",
                RelatedItemId = item.Id
            });

            await _context.SaveChangesAsync();
            var user = await _context.Users.FindAsync(userId);

            return Ok(new ClaimResponseDto
            {
                Id = claim.Id,
                Message = claim.Message,
                ProofUrl = claim.ProofUrl,
                Status = claim.Status,
                ItemId = claim.ItemId,
                ItemTitle = item.Title,
                ItemType = item.Type,
                ItemStatus = item.Status,
                RequesterId = claim.RequesterId,
                RequesterName = user!.Username,
                CreatedAt = claim.CreatedAt,
                FullName = claim.FullName,
                PhoneNumber = claim.PhoneNumber,
                Email = claim.Email,
                Address = claim.Address
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClaimResponseDto>>> GetAllClaims()
        {
            var claims = await _context.ClaimRequests
                .Include(c => c.Item)
                .Include(c => c.Requester)
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new ClaimResponseDto
                {
                    Id = c.Id,
                    Message = c.Message,
                    ProofUrl = c.ProofUrl,
                    Status = c.Status,
                    AdminFeedback = c.AdminFeedback,
                    ItemId = c.ItemId,
                    ItemTitle = c.Item.Title,
                    ItemType = c.Item.Type,
                    ItemStatus = c.Item.Status,
                    RequesterId = c.RequesterId,
                    RequesterName = c.Requester.Username,
                    CreatedAt = c.CreatedAt,
                    FullName = c.FullName,
                    PhoneNumber = c.PhoneNumber,
                    Email = c.Email,
                    Address = c.Address
                }).ToListAsync();

            return Ok(claims);
        }

        [Authorize(Roles = "Student")]
        [HttpGet("my")]
        public async Task<ActionResult<IEnumerable<ClaimResponseDto>>> GetMyClaims()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var myClaims = await _context.ClaimRequests
                .Include(c => c.Item)
                .Where(c => c.RequesterId == userId)
                .OrderByDescending(c => c.CreatedAt)
                .ToListAsync();

            var responseList = new List<ClaimResponseDto>();

            foreach (var c in myClaims)
            {
                var dto = new ClaimResponseDto
                {
                    Id = c.Id,
                    Message = c.Message,
                    ProofUrl = c.ProofUrl,
                    Status = c.Status,
                    AdminFeedback = c.AdminFeedback,
                    ItemId = c.ItemId,
                    ItemTitle = c.Item.Title,
                    ItemType = c.Item.Type,
                    ItemStatus = c.Item.Status,
                    CreatedAt = c.CreatedAt,
                    FullName = c.FullName,
                    PhoneNumber = c.PhoneNumber,
                    Email = c.Email,
                    Address = c.Address
                };

                // Set WonDispute if this user won a dispute on an item that was already claimed
                if (c.Status == "Approved" && (c.Item.Status == "Pending Handover" || c.Item.Status == "Returned"))
                {
                    var imposterClaim = await _context.ClaimRequests
                        .Where(ic => ic.ItemId == c.ItemId && ic.Id != c.Id && ic.Status == "Rejected" && ic.AdminFeedback != null && ic.AdminFeedback.Contains("You lost the dispute"))
                        .FirstOrDefaultAsync();

                    if (imposterClaim != null)
                    {
                        dto.WonDispute = true;
                    }
                }
                
                responseList.Add(dto);
            }

            return Ok(responseList);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateClaimStatus(int id, [FromBody] ClaimUpdateStatusDto request)
        {
            var claim = await _context.ClaimRequests.Include(c => c.Item).FirstOrDefaultAsync(c => c.Id == id);
            if (claim == null) return NotFound();

            if (request.Status != "Approved" && request.Status != "Rejected")
                return BadRequest("Status must be Approved or Rejected.");

            if (request.Status == "Approved")
            {
                // If the item is already claimed by someone else, this is a DISPUTE resolution
                if (claim.Item.Status == "Pending Handover" || claim.Item.Status == "Returned")
                {
                    var previousApprovedClaim = await _context.ClaimRequests
                        .FirstOrDefaultAsync(c => c.ItemId == claim.ItemId && c.Status == "Approved" && c.Id != claim.Id);

                    if (previousApprovedClaim != null)
                    {
                        previousApprovedClaim.Status = "Rejected";
                        previousApprovedClaim.AdminFeedback = "You lost the dispute. The true owner has claimed this item.";
                        
                        _context.Notifications.Add(new Notification
                        {
                            UserId = previousApprovedClaim.RequesterId,
                            Message = $"Your claim for {claim.Item.Title} was REVOKED. You lost the dispute to the true owner.",
                            RelatedItemId = claim.Item.Id
                        });
                    }
                }

                claim.Status = "Approved";
                claim.AdminFeedback = request.AdminFeedback;
                
                // If it wasn't already returned, set it to Pending Handover
                if (claim.Item.Status != "Returned")
                {
                    claim.Item.Status = "Pending Handover";
                }

                // Notify new Claimer
                _context.Notifications.Add(new Notification
                {
                    UserId = claim.RequesterId,
                    Message = claim.Item.Type == "Lost"
                        ? $"Great news! An Admin verified that you found the lost item {claim.Item.Title}. You can now chat with the owner."
                        : $"Congratulations! Your claim for {claim.Item.Title} has been APPROVED. You can now chat with the founder.",
                    RelatedItemId = claim.Item.Id
                });

                // Notify Founder
                _context.Notifications.Add(new Notification
                {
                    UserId = claim.Item.UserId,
                    Message = claim.Item.Type == "Lost"
                        ? $"The discovery of your lost item {claim.Item.Title} was approved! You can now chat with the finder."
                        : $"The claim for your item {claim.Item.Title} was approved! You can now chat with the claimer.",
                    RelatedItemId = claim.Item.Id
                });
            }
            else if (request.Status == "Rejected")
            {
                claim.Status = "Rejected";
                claim.AdminFeedback = request.AdminFeedback;

                _context.Notifications.Add(new Notification
                {
                    UserId = claim.RequesterId,
                    Message = $"Your claim for {claim.Item.Title} was REJECTED. Reason: {request.AdminFeedback}. You may reapply with better proof.",
                    RelatedItemId = claim.Item.Id
                });
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Claim status updated successfully" });
        }
    }
}
