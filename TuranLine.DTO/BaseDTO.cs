namespace TuranLine.DTO
{
    public abstract class BaseDTO
    {
        public DateTime CreatedAt { get; set; }  //= DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; } // = DateTime.UtcNow;
        public bool IsDeleted { get; set; }
    }
}
