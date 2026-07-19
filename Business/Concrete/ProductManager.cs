using Business.Abstract;
using Business.Kurallar;
using Core.Utilities.Results;
using DataAccess.Abstract;
using Entities.Concrete;
using Entities.DTO;
using System.Collections.Generic;

namespace Business.Concrete
{
    public class ProductManager : IProductService
    {
        // BAĞIMLILIK ENJEKSİYONU (Dependency Injection)
        //  Not: Biz "EfProductDal"a değil, onun soyut haline (Interface) bağımlıyız.
        // Yarın EfProductDal gider, DapperProductDal gelir, kodumuz bozulmaz.

        private readonly IProductDal _productDal;
        private readonly IStockMovementService _stockMovementService;
        private readonly IAssignmentDal _assignmentDal;
        private readonly IStockRequestDal _stockRequestDal;
        private readonly IStockMovementDal _stockMovementDal;

        public ProductManager(
            IProductDal productDal,
            IStockMovementService stockMovementService,
            IAssignmentDal assignmentDal,
            IStockRequestDal stockRequestDal,
            IStockMovementDal stockMovementDal)
        {
            _productDal = productDal;
            _stockMovementService = stockMovementService;
            _assignmentDal = assignmentDal;
            _stockRequestDal = stockRequestDal;
            _stockMovementDal = stockMovementDal;
        }

        // Ad/seri no alanlarinin ortak denetimi (ekleme ve guncellemede ayni kurallar)
        private IResult UrunMetinleriniDenetle(Product product)
        {
            if (string.IsNullOrWhiteSpace(product.Name) || product.Name.Trim().Length < 2)
            {
                return new ErrorResult("Ürün ismi en az 2 karakter olmalıdır");
            }
            if (product.Name.Length > 100)
            {
                return new ErrorResult("Ürün ismi en fazla 100 karakter olabilir.");
            }
            var uygunsuz = MetinBekcisi.UygunsuzAlanBul(
                ("Ürün adı", product.Name),
                ("Seri no", product.SerialNumber));
            if (uygunsuz != null)
            {
                return new ErrorResult($"{uygunsuz} alanında uygunsuz ifade tespit edildi. Lütfen düzeltin.");
            }
            // Konum alanlari kod niteligindedir (kufur filtresi uygulanmaz), sadece uzunluk siniri
            if ((product.Aisle?.Length > 10) || (product.Shelf?.Length > 10) || (product.Bin?.Length > 10))
            {
                return new ErrorResult("Konum alanları (Koridor/Raf/Göz) en fazla 10 karakter olabilir.");
            }
            return new SuccessResult();
        }

        public IResult Add(Product product)
        {
            var metinKontrol = UrunMetinleriniDenetle(product);
            if (!metinKontrol.Success) return metinKontrol;

            // fiyat 0 veya küçük olamaz
            if (product.Price <= 0)
            {
                return new ErrorResult("Ürün fiyatı 0'dan büyük olmalıdır");
            }
            if (product.StockQuantity < 0)
            {
                return new ErrorResult("Stok adedi eksi olamaz.");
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
            // Kayit koruması: gecmisi olan urun silinirse zimmet/talep/TIF ekranlari
            // "Ürün #7" gibi anlamsiz ID'lere doner ve resmi kayit izi kaybolur.
            var aktifZimmet = _assignmentDal.GetAll(a => a.ProductId == product.Id && a.IsActive);
            if (aktifZimmet.Count > 0)
            {
                return new ErrorResult($"Bu ürünün {aktifZimmet.Count} aktif zimmeti var; önce iade alınmalı.");
            }

            var talepVar = _stockRequestDal.GetAll(r => r.ProductId == product.Id).Count > 0;
            var tifVar = _stockMovementDal.GetAll(m => m.ProductId == product.Id).Count > 0;
            var eskiZimmetVar = _assignmentDal.GetAll(a => a.ProductId == product.Id).Count > 0;
            if (talepVar || tifVar || eskiZimmetVar)
            {
                return new ErrorResult("Bu ürünün talep/zimmet/TİF geçmişi var; kayıt bütünlüğü için silinemez. Kullanım dışıysa stoğunu 0'a çekebilirsiniz.");
            }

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
            var metinKontrol = UrunMetinleriniDenetle(product);
            if (!metinKontrol.Success) return metinKontrol;

            _productDal.Update(product);
            return new SuccessResult("Ürün güncellendi.");
        }

        // Depoya mal kabul: stok EKLENIR (uzerine yazilmaz) ve TIF gecmisine
        // "Giriş" hareketi olarak islenir. Boylece depoya giren her mal izlenebilir.
        public IResult AddStock(StokGirisDto dto, int userId)
        {
            if (dto.Quantity <= 0)
            {
                return new ErrorResult("Giriş adedi en az 1 olmalıdır.");
            }
            if (dto.Quantity > 100000)
            {
                return new ErrorResult("Tek seferde en fazla 100.000 adet giriş yapılabilir.");
            }
            if (dto.Note != null && dto.Note.Length > 300)
            {
                return new ErrorResult("Açıklama en fazla 300 karakter olabilir.");
            }
            if (MetinBekcisi.UygunsuzMu(dto.Note))
            {
                return new ErrorResult("Açıklama alanında uygunsuz ifade tespit edildi. Lütfen düzeltin.");
            }

            var product = _productDal.Get(p => p.Id == dto.ProductId);
            if (product == null)
            {
                return new ErrorResult("Böyle bir ürün bulunamadı.");
            }

            product.StockQuantity += dto.Quantity;
            _productDal.Update(product);

            _stockMovementService.Add(new StockMovement
            {
                ProductId = product.Id,
                UserId = userId, // mal kabulu yapan yonetici
                MovementType = "Giriş",
                Quantity = dto.Quantity,
                Description = string.IsNullOrWhiteSpace(dto.Note)
                    ? $"Depoya mal kabul edildi ({dto.Quantity} adet)."
                    : $"Depoya mal kabul edildi ({dto.Quantity} adet). Not: {dto.Note.Trim()}"
            });

            return new SuccessResult($"Stok girişi yapıldı. Yeni stok: {product.StockQuantity} adet.");
        }
    }
}
