using Business.Abstract;
using Business.Kurallar;
using Core.Utilities.Results;
using DataAccess.Abstract;
using Entities.Concrete;
using System.Collections.Generic;
using System.Linq;

namespace Business.Concrete
{
    public class StockRequestManager : IStockRequestService
    {
        private readonly IStockRequestDal _stockRequestDal;
        private readonly IProductService _productService; // stok düşmek için ekledik
        private readonly IAppUserDal _appUserDal; // kullanıcı bilgilerini çekmek için
        private readonly IStockMovementService _stockMovementService;
        private readonly IAssignmentService _assignmentService;


        public StockRequestManager(
             IStockRequestDal stockRequestDal,
             IProductService productService,
             IAppUserDal appUserDal,
             IStockMovementService stockMovementService,
             IAssignmentService assignmentService) // YENİ GELDİ
        {
            _stockRequestDal = stockRequestDal;
            _productService = productService;
            _appUserDal = appUserDal;
            _stockMovementService = stockMovementService;
            _assignmentService = assignmentService; // YENİ GELDİ
        }

        public IResult Add(StockRequest request, int requestingUserId)
        {
            // istek atan kişiyi bul
            var user = _appUserDal.Get(u => u.Id == requestingUserId);
            if (user == null)
            {
                return new ErrorResult("Kullanıcı doğrulanamadı!");

            }
            if (request.Quantity <= 0)
            {
                return new ErrorResult("Talep adedi en az 1 olmalıdır.");
            }
            if (request.Note != null && request.Note.Length > 500)
            {
                return new ErrorResult("Gerekçe en fazla 500 karakter olabilir.");
            }
            if (MetinBekcisi.UygunsuzMu(request.Note))
            {
                return new ErrorResult("Gerekçe alanında uygunsuz ifade tespit edildi. Lütfen düzeltin.");
            }
            var productResult = _productService.GetById(request.ProductId);
            if (!productResult.Success || productResult.Data == null)
            {
                return new ErrorResult("Böyle bir ürün sistemde bulunamadı!");
            }
            if (productResult.Data.StockQuantity < request.Quantity)
            {
                return new ErrorResult($"Yetersiz stok! Depoda sadece {productResult.Data.StockQuantity} adet mevcut.");
            }
            // güvenlik için idleri ezdik ve otomatik atıyoruz
            if (user.SupervisorId == null)
            {
                // Amiri olmayan kullanicinin (or. Admin) talebi amir onayini atlayip
                // dogrudan Admin kuyruguna (Status=2) duser.
                // DUZELTME: Eskiden asagida Status=0'a geri eziliyordu ve talep
                // sonsuza dek "Amir Bekliyor"da kaliyordu.
                request.SupervisorId = user.Id;
                request.Status = 2;
            }
            else
            {
                request.SupervisorId = user.SupervisorId.Value;
                request.Status = 0; // normal akis: once amir onayi
            }
            request.TargetPersonnelId = user.Id;

            _stockRequestDal.Add(request);
            return new SuccessResult("Talebiniz oluşturuldu ve onaya gönderildi.");
        }

        public IDataResult<List<StockRequest>> GetAll()
        {
            return new SuccessDataResult<List<StockRequest>>(_stockRequestDal.GetAll(), "Talepler listelendi.");
        }

        public IDataResult<List<StockRequest>> GetBySupervisor(int supervisorId)
        {
            // Sadece bu amire gelen talepleri getir
            return new SuccessDataResult<List<StockRequest>>(_stockRequestDal.GetAll(r => r.SupervisorId == supervisorId));
        }

        // "Taleplerim" sayfasi: personel kendi taleplerinin akibetini gorur
        // (en yeni talep en ustte)
        public IDataResult<List<StockRequest>> GetByRequester(int userId)
        {
            var liste = _stockRequestDal.GetAll(r => r.TargetPersonnelId == userId)
                .OrderByDescending(r => r.CreatedDate)
                .ToList();
            return new SuccessDataResult<List<StockRequest>>(liste, "Talepleriniz listelendi.");
        }
        // Amirin sevk etme kısmı
        public IResult ForwardToAdmin(int requestId)
        {
            var request = _stockRequestDal.Get(r => r.Id == requestId);
            if (request == null) return new ErrorResult("Talep bulunamadı!");

            // DÜZELTME: Eğer durum 0 (Bekliyor) DEĞİLSE hata fırlat.
            if (request.Status != 0)
            {
                return new ErrorResult("Bu talep zaten işlem görmüş veya sevk edilmiş!");
            }

            request.Status = 2; // 2 = admine sevk edildi
            _stockRequestDal.Update(request);

            return new SuccessResult("Talep onaylandı ve Admin birimine sevk edildi.");
        }





        // Onaylama ve stok düşme kısmı 
        public IResult Approve(int requestId)
        {
            var request = _stockRequestDal.Get(r => r.Id == requestId);
            if (request == null) return new ErrorResult("Talep bulunamadı!");
            if (request.Status != 2) return new ErrorResult("Bu talep zaten daha önce onaylanmış veya reddedilmiş!");

            //Ürünü getir
            var productResult = _productService.GetById(request.ProductId);
            if (!productResult.Success) return new ErrorResult("Ürün bulunamadı!");

            var product = productResult.Data;

            // Talep beklerken başka biri son stoğu alırsa
            if (product.StockQuantity < request.Quantity)
            {
                return new ErrorResult("Bu talep onaylanamaz çünkü depoda yeterli stok kalmamış!");
            }
            // Depodan stoğu düş
            product.StockQuantity -= request.Quantity;
            _productService.Update(product);

            if (product.IsDemirbas)
            {
                var assignment = new Assignment                                                                                                                                                                                                                                                                                                                                                                                                                                    
                {
                    ProductId = product.Id,
                    UserId = request.TargetPersonnelId,
                    SerialNumber = product.SerialNumber
                };

                // Artık servisi çağırabiliriz!
                _assignmentService.Add(assignment);
            }

            //Talebi onaylandı yapıyorruz
            request.Status = 1;
            _stockRequestDal.Update(request);

            var movementLog = new StockMovement
            {
                ProductId = request.ProductId,
                UserId = request.TargetPersonnelId,//Malzemeyi alan kişi
                SupervisorId = request.SupervisorId,// Onaylayan amir
                MovementType = "Çıkış", // depodan ürün çıkıyor
                Quantity = request.Quantity,
                Description = $"Talep#{request.Id} Admin tarafından onaylandı ve malzemeler teslim edildi."
            };
            _stockMovementService.Add(movementLog);

            return new SuccessResult("Talep onaylandı ve malzemeler stoktan düştü");

        }
        // Talep sahibinin YANLIS actigi bekleyen talebi geri cekmesi.
        // Guvenlik: yalnizca talebin sahibi (TargetPersonnelId) iptal edebilir;
        // sonuclanmis (onayli/red) talep iptal edilemez. Status=-2 = Iptal Edildi.
        public IResult Cancel(int requestId, int userId)
        {
            var request = _stockRequestDal.Get(r => r.Id == requestId);
            if (request == null) return new ErrorResult("Talep bulunamadı!");

            if (request.TargetPersonnelId != userId)
            {
                return new ErrorResult("Sadece kendi talebinizi iptal edebilirsiniz.");
            }
            if (request.Status != 0 && request.Status != 2)
            {
                return new ErrorResult("Sonuçlanmış talep iptal edilemez.");
            }

            request.Status = -2; // Iptal Edildi
            request.Note = string.IsNullOrWhiteSpace(request.Note)
                ? "Talep sahibi tarafından iptal edildi."
                : $"{request.Note} | Talep sahibi tarafından iptal edildi.";
            _stockRequestDal.Update(request);

            return new SuccessResult("Talebiniz iptal edildi.");
        }

        // Reddetme metodu
        public IResult Reject(int requestId, string rejectReason)
        {
            var request = _stockRequestDal.Get(r => r.Id == requestId);
            if (request == null) return new ErrorResult("Talep bulunamadı!");

            // DÜZELTME: Sadece 0 (Amir Bekliyor) veya 2 (Admin Bekliyor) durumlarındayken reddedilebilir.
            if (request.Status != 0 && request.Status != 2)
            {
                return new ErrorResult("İşlem görmüş veya bitmiş talep tekrar değiştirilemez!");
            }

            if (MetinBekcisi.UygunsuzMu(rejectReason))
            {
                return new ErrorResult("Red sebebinde uygunsuz ifade tespit edildi. Lütfen düzeltin.");
            }

            request.Status = -1; // Reddedildi

            // Mevcut notun üzerine red sebebini düzgünce ekleyelim
            request.Note = string.IsNullOrWhiteSpace(request.Note)
                ? $"Red Sebebi: {rejectReason}"
                : $"{request.Note} | Red Sebebi: {rejectReason}";

            _stockRequestDal.Update(request);
            return new SuccessResult("Talep reddedildi.");
        }
    }
}