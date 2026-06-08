namespace FindMyThing.Api.DTOs
{
    public class ItemCreateDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string LocationFoundOrLost { get; set; } = string.Empty;
        public DateTime DateFoundOrLost { get; set; }
        public string Type { get; set; } = "Lost"; // "Lost" or "Found"
        public IFormFile? Image { get; set; }
    }

    public class ItemResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string LocationFoundOrLost { get; set; } = string.Empty;
        public DateTime DateFoundOrLost { get; set; }
        public string? ImageUrl { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
