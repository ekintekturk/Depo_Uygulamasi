using Core.DataAccess.Concrete.EntityFramework;
using DataAccess.Abstract;
using Entities.Concrete;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.Concrete.EntityFramework
{
    public class EfStockRequestDal : EfEntityRepositoryBase<StockRequest, MinistryContext>, IStockRequestDal
    {
        // Talep ekleme, onaylama durumunu güncelleme işlemleri hazır.
    }
}
