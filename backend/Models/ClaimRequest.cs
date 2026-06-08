namespace FindMyThing.Api.Models
{
    public class ClaimRequest
    {
        public int Id { get; set; }
        public string Message { get; set; } = string.Empty;
        public string ProofUrl { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending"; // "Pending", "Approved", "Rejected"
        public string? AdminFeedback { get; set; }

        public string FullName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;

        public int ItemId { get; set; }
        public Item Item { get; set; } = null!;

        public int RequesterId { get; set; }
        public User Requester { get; set; } = null!;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
