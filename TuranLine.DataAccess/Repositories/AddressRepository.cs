using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.DataAccess.Context;
using TuranLine.DataAccess.Interfaces;
using TuranLine.Entity;

namespace TuranLine.DataAccess.Repositories
{
    public class AddressRepository : Repository<Address>, IAddressRepository
    {
        private readonly TuranLineContext _context;

        public AddressRepository (TuranLineContext context) : base(context)
        {
            _context = context;
        }

        public async Task<List<Address>> GetAllAsync(int page, int pageSize)
        {
            if (page < 1) page = 1;
            if (pageSize < 1 || pageSize > 100) pageSize = 10;

            return await _context.Addresses
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .OrderBy(r => r.CreatedAt)
                .ToListAsync();
        }

        public async Task<bool> ExistsAsync(string region, string city, string branchNumber, Guid? excludeId = null)
        {
            var query = _context.Addresses.Where(a => a.Region == region && a.City == city && a.BranchNumber == branchNumber);

            if (excludeId.HasValue)
            {
                query = query.Where(a => a.Id != excludeId.Value);
            }
            
            return await query.AnyAsync();

        }


    }
}
