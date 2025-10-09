using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.Entity;

namespace TuranLine.DataAccess.Interfaces
{
    public interface IAddressRepository : IRepository<Address>
    {
        Task<bool> ExistsAsync(string region, string city, string branchNumber, Guid? excludeId = null);   
    }
}
