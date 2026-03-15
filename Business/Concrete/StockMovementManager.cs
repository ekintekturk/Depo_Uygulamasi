using Business.Abstract;
using Core.Utilities.Results;
using DataAccess.Abstract;
using Entities.Concrete;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Business.Concrete
{
    public class StockMovementManager : IStockMovementService
    {
        private readonly IStockMovementDal _stockMovementDal;

        public StockMovementManager(IStockMovementDal stockMovementDal)
        {
            _stockMovementDal = stockMovementDal;
        }
        public IResult Add(StockMovement stockMovement)
        {
            // işlem tarihi dışarıdan gelmesin sistemin saatini zorunlu basalım
            stockMovement.MovementDate = DateTime.UtcNow;
            stockMovement.CreatedDate = DateTime.UtcNow;
            stockMovement.IsActive = true;

            _stockMovementDal.Add(stockMovement);
            return new SuccessResult("Stok hareketi sisteme loglandı.");
        }

        public IDataResult<List<StockMovement>>  GetAll()
        {
            // tüm logları liste olarak döndürüyoruz
            return new SuccessDataResult<List<StockMovement>>(_stockMovementDal.GetAll(), "Stok hareketleri listelendi.");
        }
       
    }
}
