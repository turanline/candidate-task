using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.Entity;

namespace TuranLine.DataAccess.Configurations
{
    public class AddressConfiguration : BaseEntityConfiguration<Address>
    {
        public override void Configure(EntityTypeBuilder<Address> builder)
        {
            builder.HasKey(c => c.Id);
            builder.Property(c => c.Id).HasDefaultValueSql("gen_random_uuid()");

            builder.Property(e => e.Region).IsRequired().HasMaxLength(100);
            builder.Property(e => e.City).IsRequired().HasMaxLength(100);
            builder.Property(e => e.BranchNumber).IsRequired().HasMaxLength(50);
            builder.Property(e => e.FullAddress).IsRequired().HasMaxLength(500);
            builder.Property(e => e.Phone).HasMaxLength(20);
            builder.Property(e => e.WorkingHours).HasMaxLength(200);

            builder.HasIndex(e => new { e.Region, e.City, e.BranchNumber }).IsUnique();

        }
    }
}
