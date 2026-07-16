using Business.Abstract;
using Core.Utilities.Results;
using DataAccess.Abstract;
using Entities.Concrete;
using Entities.DTO;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Business.Concrete
{
    public  class AssignmentManager : IAssignmentService
    {
        private readonly IAssignmentDal _assignmentDal;
        private readonly IProductService _productService;
        private readonly IStockMovementService _stockMovementService;
        private readonly IAppUserDal _appUserDal; // dogrudan zimmette personeli dogrulamak icin
        public AssignmentManager(IAssignmentDal assignmentDal, IProductService productService, IStockMovementService stockMovementService, IAppUserDal appUserDal)
        {
            _assignmentDal = assignmentDal;
            _productService = productService;
            _stockMovementService = stockMovementService;
            _appUserDal = appUserDal;
        }
        public IResult Add(Assignment assignment)
        {
            // sistemin zorunlu alanlarını güvene alıyoz
            assignment.AssignedDate = DateTime.UtcNow;
            assignment.IsActive = true;
            assignment.CreatedDate = DateTime.UtcNow;

            _assignmentDal.Add(assignment);
            return new SuccessResult("Zimmet fişi sisteme başarıyla kaydedildi.");
        }
        public IDataResult<List<Assignment>> GetAll()
        {
            return new SuccessDataResult<List<Assignment>>(_assignmentDal.GetAll(),"Tüm zimmetler listelendi.");
        }
        public IDataResult<List<Assignment>> GetActiveAssignmentsByUser(int userId)
        {
            // Sadece iade edilmemiş (IsActive = true) olan aktif zimmetleri getirir
            return new SuccessDataResult<List<Assignment>>(_assignmentDal.GetAll(a => a.UserId == userId && a.IsActive == true));
        }
        // Zimmet iade mantığı 
        public IResult ReturnAssignment(int assignmentId)
        {
            var assignment = _assignmentDal.Get(a => a.Id == assignmentId);
            if (assignment == null) return new ErrorResult("Zimmet kaydı bulunamadı.");
            if (!assignment.IsActive) return new ErrorResult("Bu cihaz zaten iade edilmiş!");

            //zimmeti kapatıyoruz
            assignment.IsActive = false;
            assignment.ReturnDate = DateTime.UtcNow;
            _assignmentDal.Update(assignment);
            // stoğu 1 arttırıyoruz
            var product = _productService.GetById(assignment.ProductId).Data;
            if (product != null)
            {
                product.StockQuantity += 1;
                _productService.Update(product);
            
            // tif loglarına  iade olarak yazıyoruz 
            _stockMovementService.Add(new StockMovement
            {
                ProductId = product.Id,
                UserId = assignment.UserId,
                MovementType = "Giriş", //depoya mal giriyor
                Quantity = 1,
                MovementDate = DateTime.UtcNow,
                Description = $"Demirbaş (#{assignment.Id}) personel tarafından depoya iade edildi. Seri No: {assignment.SerialNumber}"

            });
        }
            return new SuccessResult("Zimmet başarıyla iade edildi ve stok güncellendi.");
        }

        // Admin'in talep sureci olmadan dogrudan zimmet vermesi.
        // Ornek: personel ise basladi, laptop hemen zimmetlenecek — talep/onay turu beklenmez.
        // Talep onayindaki akisin aynisi isler: stok duser + zimmet dogar + TIF'e "Çıkış" yazilir.
        public IResult AssignDirect(ZimmetForCreateDto dto, int adminId)
        {
            var user = _appUserDal.Get(u => u.Id == dto.UserId);
            if (user == null) return new ErrorResult("Zimmet verilecek personel bulunamadı.");
            if (!user.Status) return new ErrorResult("Pasif durumdaki personele zimmet verilemez.");

            var productResult = _productService.GetById(dto.ProductId);
            if (!productResult.Success || productResult.Data == null)
            {
                return new ErrorResult("Böyle bir ürün sistemde bulunamadı.");
            }
            var product = productResult.Data;

            if (!product.IsDemirbas)
            {
                return new ErrorResult("Bu ürün demirbaş değil; sarf malzemeleri zimmetlenemez (talep süreciyle teslim edilir).");
            }
            if (product.StockQuantity < 1)
            {
                return new ErrorResult("Bu demirbaşın deposunda hiç stok kalmamış.");
            }

            // stok dus
            product.StockQuantity -= 1;
            _productService.Update(product);

            // zimmeti olustur (Add icinde tarih/aktiflik guvene aliniyor)
            Add(new Assignment
            {
                ProductId = product.Id,
                UserId = user.Id,
                SerialNumber = product.SerialNumber
            });

            // TIF gecmisine isle
            _stockMovementService.Add(new StockMovement
            {
                ProductId = product.Id,
                UserId = user.Id,
                SupervisorId = adminId, // islemi yapan yonetici
                MovementType = "Çıkış",
                Quantity = 1,
                Description = $"Doğrudan zimmet: {product.Name}, {user.FullName} adlı personele yönetici tarafından zimmetlendi."
            });

            return new SuccessResult($"{product.Name}, {user.FullName} adlı personele zimmetlendi.");
        }

    }
}
