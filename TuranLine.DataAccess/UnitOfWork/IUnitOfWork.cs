using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.DataAccess.Interfaces;
using Microsoft.EntityFrameworkCore.Storage;

namespace TuranLine.DataAccess.UnitOfWork
{
    public interface IUnitOfWork : IDisposable
    {
        // Gerek yok ama maintainable olması için ekledim. Tüm repoları buradan çekabiliriz.
        IRepository<T> GetRepository<T>() where T : class;

        IAddressRepository Addresses { get; }

        Task<int> SaveChangesAsync();
        Task BeginTransactionAsync();
        Task CommitTransactionAsync();
        Task RollbackTransactionAsync();
        
        // Add ExecutionStrategy for retry policy compatibility
        IExecutionStrategy GetExecutionStrategy();
    }
}
