using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.DTO;
using TuranLine.Entity;

namespace TuranLine.Business.Interfaces
{
    public interface IAddressService
    {
        Task<List<Address>> GetAddressesAsync(int page = 1, int pageSize = 10);
        Task<Address?> GetAddressByIdAsync(Guid id);
        Task<Address> CreateAddressAsync(AddressCreateDTO addressCreateDTO);
        Task<Address> UpdateAddressAsync(Guid id, AddressUpdateDTO addressUpdateDTO);
        Task DeleteAddressAsync(Guid id);
        Task<List<ImportResultDto>> ImportAddressesAsync(BulkImportDto bulkImportDto);
    }
}
