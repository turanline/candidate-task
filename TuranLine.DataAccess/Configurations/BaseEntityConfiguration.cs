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
    public abstract class BaseEntityConfiguration<T>: IEntityTypeConfiguration<T> where T : BaseEntity
    {
        public virtual void Configure(EntityTypeBuilder<T> builder)
        {
            builder.Property(e => e.CreatedAt);
            builder.Property(e => e.UpdatedAt)
                   .IsRequired(false);
            builder.Property(e => e.IsDeleted)
                   .HasDefaultValue(false);
        }
    }
}
