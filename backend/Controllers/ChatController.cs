using System.Security.Claims;
using FindMyThing.Api.Data;
using FindMyThing.Api.DTOs;
using FindMyThing.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FindMyThing.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ChatController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ChatController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("{itemId}")]
        public async Task<ActionResult<IEnumerable<ChatMessageDto>>> GetChatHistory(int itemId)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var item = await _context.Items.FindAsync(itemId);
            if (item == null) return NotFound("Item not found.");

            // Get approved claim for this item
            var approvedClaim = await _context.ClaimRequests
                .FirstOrDefaultAsync(c => c.ItemId == itemId && c.Status == "Approved");

            if (approvedClaim == null) return BadRequest("Chat is only available for resolved claims.");

            if (userId != item.UserId && userId != approvedClaim.RequesterId)
            {
                return Forbid("You are not a participant in this item's chat.");
            }

            var messages = await _context.ChatMessages
                .Include(m => m.Sender)
                .Where(m => m.ItemId == itemId)
                .OrderBy(m => m.CreatedAt)
                .Select(m => new ChatMessageDto
                {
                    Id = m.Id,
                    ItemId = m.ItemId,
                    SenderId = m.SenderId,
                    SenderName = m.Sender!.Username,
                    ReceiverId = m.ReceiverId,
                    Content = m.Content,
                    CreatedAt = m.CreatedAt
                })
                .ToListAsync();

            return Ok(messages);
        }

        [HttpPost]
        public async Task<ActionResult<ChatMessageDto>> SendMessage(ChatMessageCreateDto request)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var item = await _context.Items.FindAsync(request.ItemId);
            if (item == null) return NotFound("Item not found.");

            var approvedClaim = await _context.ClaimRequests
                .FirstOrDefaultAsync(c => c.ItemId == request.ItemId && c.Status == "Approved");

            if (approvedClaim == null) return BadRequest("Chat is only available for resolved claims.");

            if (userId != item.UserId && userId != approvedClaim.RequesterId)
            {
                return Forbid("You are not a participant in this item's chat.");
            }

            // The receiver should be the other participant
            int correctReceiverId = (userId == item.UserId) ? approvedClaim.RequesterId : item.UserId;

            var message = new ChatMessage
            {
                ItemId = request.ItemId,
                SenderId = userId,
                ReceiverId = correctReceiverId,
                Content = request.Content
            };

            _context.ChatMessages.Add(message);

            // Optional: Notify the receiver
            _context.Notifications.Add(new Notification
            {
                UserId = correctReceiverId,
                Message = $"New message regarding {item.Title}",
                RelatedItemId = item.Id
            });

            await _context.SaveChangesAsync();

            var sender = await _context.Users.FindAsync(userId);

            return Ok(new ChatMessageDto
            {
                Id = message.Id,
                ItemId = message.ItemId,
                SenderId = message.SenderId,
                SenderName = sender!.Username,
                ReceiverId = message.ReceiverId,
                Content = message.Content,
                CreatedAt = message.CreatedAt
            });
        }
    }
}
