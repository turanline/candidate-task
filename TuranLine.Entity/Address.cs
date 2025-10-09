namespace TuranLine.Entity
{
    public class Address : BaseEntity
    {
        public Guid Id { get; set; }

        public string Region { get; set; } = string.Empty;

        public string City { get; set; } = string.Empty;

        public string BranchNumber { get; set; } = string.Empty;

        public string FullAddress { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string? WorkingHours { get; set; }

    }
}
