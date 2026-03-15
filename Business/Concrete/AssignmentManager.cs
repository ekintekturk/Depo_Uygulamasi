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
    public  class AssignmentManager : IAssignmentService
    {
        private readonly IAssignmentDal _assignmentDal;
        private readonly IProductService _productService;
        private readonly IStockMovementService _stockMovementService;
        public AssignmentManager(IAssignmentDal assignmentDal, IProductService productService, IStockMovementService stockMovementService)
        {
            _assignmentDal = assignmentDal;
            _productService = productService;
            _stockMovementService = stockMovementService;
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
        
    }
}
