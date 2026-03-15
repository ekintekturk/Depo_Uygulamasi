using Core.DataAccess.Concrete.EntityFramework;
using DataAccess.Abstract;
using Entities.Concrete;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.Concrete.EntityFramework
{// Formül: Base Sınıfın Gücü (CRUD) + Interface İmzası
    public class EfProductDal : EfEntityRepositoryBase<Product, MinistryContext>, IProductDal
    {
        // İçine kod yazmana gerek yok!
        // Ekleme, Silme, Güncelleme metodları EfEntityRepositoryBase'den miras geldi bile.
    }
}
