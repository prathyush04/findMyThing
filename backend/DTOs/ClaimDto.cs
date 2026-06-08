namespace FindMyThing.Api.DTOs
{
    public class ClaimCreateDto
    {
        public int ItemId { get; set; }
        public string Message { get; set; } = string.Empty;
        public IFormFile? ProofImage { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
    }

    public class ClaimUpdateStatusDto
    {
        public string Status { get; set; } = "Pending"; // "Approved" or "Rejected"
        public string? AdminFeedback { get; set; }
    }

    public class ClaimResponseDto
    {
        public int Id { get; set; }
        public string Message { get; set; } = string.Empty;
        public string ProofUrl { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? AdminFeedback { get; set; }
        public int ItemId { get; set; }
        public string ItemTitle { get; set; } = string.Empty;
        public string ItemType { get; set; } = string.Empty;
        public string ItemStatus { get; set; } = string.Empty;
        public int RequesterId { get; set; }
        public string RequesterName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        
        public string FullName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public bool WonDispute { get; set; }
    }
}
