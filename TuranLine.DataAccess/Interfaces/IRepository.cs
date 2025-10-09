using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace TuranLine.DataAccess.Interfaces
{
    public interface IRepository<T> where T : class
    {
        // Çoklu - Tekli Listeleme, Filtreleme
        Task<List<T>> GetAllAsync();
        Task<List<T>> GetAllAsync(int page, int pageSize);
        Task<T?> GetByIdAsync(Guid id);

        // Count için
        Task<int> CountAsync();
        Task<int> CountAsync(Expression<Func<T, bool>>? filter);

        // Ekleme
        Task<T> AddAsync(T entity);

        //Update
        Task<T> UpdateAsync(T entity);

        //Silme
        Task RemoveAsync(Guid id);
        Task RemoveAsync(T entity);

        // Karşılaştırma
        Task<bool> ExistsAsync(Guid id);

        //Bulma
        Task<List<T>> FindAsync(Expression<Func<T, bool>> filter);

        // İlk kaydı getirme
        Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> filter);

        // Any için
        Task<bool> AnyAsync(Expression<Func<T, bool>> filter);



    }
}
