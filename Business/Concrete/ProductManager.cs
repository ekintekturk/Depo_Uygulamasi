using Business.Abstract;
using Core.Utilities.Results;
using DataAccess.Abstract;
using Entities.Concrete;
using System.Collections.Generic;

namespace Business.Concrete
{
    public class ProductManager : IProductService
    {
        // BAĞIMLILIK ENJEKSİYONU (Dependency Injection)
        //  Not: Biz "EfProductDal"a değil, onun soyut haline (Interface) bağımlıyız.
        // Yarın EfProductDal gider, DapperProductDal gelir, kodumuz bozulmaz.

        private readonly IProductDal _productDal;

        public ProductManager(IProductDal productDal)
        {
            _productDal = productDal;
        }

        public IResult Add(Product product)
        {
            // Urun ismi en az 2 karakter olsun
            if(product.Name.Length < 2)
            {
                return new ErrorResult("Ürün ismi en az 2 karakter olmalıdır");
            }
            // fiyat 0 veya küçük olamaz
            if (product.Price <= 0)
            {
                return new ErrorResult("Ürün fiyatı 0'dan büyük olmalıdır");
            }
            // Tarihi burada postgre için utc basıyoruz
            product.CreatedDate = DateTime.UtcNow;
            // kritik seviye standart seviye
            if (product.CriticalLevel == 0)
            {
                product.CriticalLevel = 5;
            }
            
            _productDal.Add(product);

            //İşlem başarılı ,mesaşı dön
            return new SuccessResult("Ürün  başarıyla eklendi.");
        }

        public IResult Delete(Product product)
        {
            _productDal.Delete(product);
            return new SuccessResult("Ürün başarıyla silindi.");
        }

        public IDataResult<List<Product>> GetAll()
        {
            // Veriyi çekip SuccessDataResult içine koyuyoruz
            return new SuccessDataResult<List<Product>>(_productDal.GetAll(), "Ürünler listelendi)");
        }

        public IDataResult<Product> GetById(int productId)
        {
            var product =_productDal.Get(p=>p.Id == productId);
            if (product == null)
            {
                return new ErrorDataResult<Product>("Böyle bir ürün bulunamadı.");
            }
            return new  SuccessDataResult<Product>(product);
        }

        public IResult Update(Product product)
        {
            _productDal.Update(product);
            return new SuccessResult("Ürün güncellendi.");
        }
    }
}