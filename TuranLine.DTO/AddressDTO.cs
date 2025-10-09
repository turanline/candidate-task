using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace TuranLine.DTO
{
    public class AddressDTO : BaseDTO
    {
        public Guid Id { get; set; }

        public string Region { get; set; } = string.Empty;

        public string City { get; set; } = string.Empty;

        public string BranchNumber { get; set; } = string.Empty;

        public string FullAddress { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string? WorkingHours { get; set; }
    }

    public class AddressCreateDTO : BaseDTO
    {
        public string Region { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string BranchNumber { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? WorkingHours { get; set; }
    }

    public class AddressUpdateDTO : BaseDTO
    {
        public Guid Id { get; set; }
        public string Region { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string BranchNumber { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? WorkingHours { get; set; }
    }

    public class AddressListDTO : BaseDTO
    {
        public Guid Id { get; set; }
        public string Region { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string BranchNumber { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? WorkingHours { get; set; }
    }

    public class BulkImportDto
    {
        public string? Text { get; set; }
        public string[]? Lines { get; set; }
    }

    public class ImportResultDto
    {
        public bool Success { get; set; }
        public string? ErrorMessage { get; set; }
        public AddressListDTO? CreatedAddress { get; set; }
        public int LineNumber { get; set; }
        public string? LineContent { get; set; }
    }
}
