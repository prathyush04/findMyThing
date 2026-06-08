namespace FindMyThing.Api.Models
{
    public class Item
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string LocationFoundOrLost { get; set; } = string.Empty;
        public DateTime DateFoundOrLost { get; set; }
        public string? ImageUrl { get; set; }
        public string Type { get; set; } = "Lost"; // "Lost" or "Found"
        public string Status { get; set; } = "Open"; // "Open", "Claimed", "Resolved"
        
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public ICollection<ClaimRequest> ClaimRequests { get; set; } = new List<ClaimRequest>();
    }
}
