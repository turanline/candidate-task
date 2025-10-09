using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.DTO;

namespace TuranLine.Business.Interfaces
{
    public interface IAddressParsingService
    {
        AddressCreateDTO? ParseAddressLine(string line);
    }
}
