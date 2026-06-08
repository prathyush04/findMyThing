namespace FindMyThing.Api.DTOs
{
    public class ChatMessageDto
    {
        public int Id { get; set; }
        public int ItemId { get; set; }
        public int SenderId { get; set; }
        public string SenderName { get; set; } = string.Empty;
        public int ReceiverId { get; set; }
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class ChatMessageCreateDto
    {
        public int ItemId { get; set; }
        public int ReceiverId { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}
