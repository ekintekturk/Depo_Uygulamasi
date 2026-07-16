using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;

namespace Core.DataAccess.Concrete.EntityFramework
{
    // TEntity: Tablo (Product), TContext: Veritabani
    //
    // ONEMLI DEGISIKLIK (refactor): Eskiden her metod "new TContext()" ile
    // kendi baglantisini olusturuyordu. Bu, baglanti ayarinin OnConfiguring'e
    // gomulmesine ve canli ortamda "localhost'a baglanamiyorum" hatasina yol acti.
    // Artik context Dependency Injection ile disaridan geliyor: tek dogruluk
    // kaynagi Program.cs'teki AddDbContext ayari.
    public class EfEntityRepositoryBase<TEntity, TContext> : IEntityRepository<TEntity>
        where TEntity : class, new()
        where TContext : DbContext
    {
        protected readonly TContext Context;

        public EfEntityRepositoryBase(TContext context)
        {
            Context = context;
        }

        public void Add(TEntity entity)
        {
            Context.Set<TEntity>().Add(entity);
            Context.SaveChanges();
        }

        public void Delete(TEntity entity)
        {
            Context.Set<TEntity>().Remove(entity);
            Context.SaveChanges();
        }

        public TEntity Get(Expression<Func<TEntity, bool>> filter)
        {
            return Context.Set<TEntity>().SingleOrDefault(filter);
        }

        public List<TEntity> GetAll(Expression<Func<TEntity, bool>> filter = null)
        {
            // Filtre varsa uygula, yoksa hepsini getir
            return filter == null
                ? Context.Set<TEntity>().ToList()
                : Context.Set<TEntity>().Where(filter).ToList();
        }

        public void Update(TEntity entity)
        {
            Context.Set<TEntity>().Update(entity);
            Context.SaveChanges();
        }
    }
}
