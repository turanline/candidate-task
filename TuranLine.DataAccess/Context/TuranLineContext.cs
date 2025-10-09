using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.DataAccess.Configurations;
using TuranLine.Entity;

namespace TuranLine.DataAccess.Context
{
    public class TuranLineContext : DbContext
    {

        public TuranLineContext(DbContextOptions<TuranLineContext> options) : base(options)
        { }

        public DbSet<Address> Addresses { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfiguration(new AddressConfiguration());

            base.OnModelCreating(modelBuilder);
        }
    }

}
