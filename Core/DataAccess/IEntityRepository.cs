using System;
using System.Collections.Generic;
using System.Linq.Expressions;

namespace Core.DataAccess
{
    // T: Çalışacağımız veritabanı tablosu (Product, User vs.)
    // class: T bir referans tip olmalı
    // new(): T new'lenebilir olmalı (interface olamaz)
    public interface IEntityRepository<T> where T : class, new()
    {
        List<T> GetAll(Expression<Func<T, bool>> filter = null); // Filtreli veya hepsini getir
        T Get(Expression<Func<T, bool>> filter); // Tek bir kayıt getir
        void Add(T entity);
        void Update(T entity);
        void Delete(T entity);
    }
}