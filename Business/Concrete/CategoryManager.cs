using Business.Abstract;
using Business.Kurallar;
using Core.Utilities.Results;
using DataAccess.Abstract;
using Entities.Concrete;
using System;
using System.Collections.Generic;

namespace Business.Concrete
{
    public class CategoryManager : ICategoryService
    {
        private readonly ICategoryDal _categoryDal;
        private readonly IProductDal _productDal; // silme korumasi icin

        public CategoryManager(ICategoryDal categoryDal, IProductDal productDal)
        {
            _categoryDal = categoryDal;
            _productDal = productDal;
        }

        // Ad/aciklama denetimi: ekleme ve guncellemede ayni kurallar
        private IResult MetinleriDenetle(Category category)
        {
            if (string.IsNullOrWhiteSpace(category.Name) || category.Name.Trim().Length < 2)
            {
                return new ErrorResult("Kategori adı en az 2 karakter olmalıdır.");
            }
            if (category.Name.Length > 60)
            {
                return new ErrorResult("Kategori adı en fazla 60 karakter olabilir.");
            }
            var uygunsuz = MetinBekcisi.UygunsuzAlanBul(
                ("Kategori adı", category.Name),
                ("Açıklama", category.Description));
            if (uygunsuz != null)
            {
                return new ErrorResult($"{uygunsuz} alanında uygunsuz ifade tespit edildi.");
            }
            return new SuccessResult();
        }

        public IResult Add(Category category)
        {
            var kontrol = MetinleriDenetle(category);
            if (!kontrol.Success) return kontrol;

            category.CreatedDate = DateTime.UtcNow;
            _categoryDal.Add(category);
            return new SuccessResult("Kategori başarıyla eklendi.");
        }

        public IResult Update(Category category)
        {
            var mevcut = _categoryDal.Get(c => c.Id == category.Id);
            if (mevcut == null) return new ErrorResult("Kategori bulunamadı.");

            var kontrol = MetinleriDenetle(category);
            if (!kontrol.Success) return kontrol;

            mevcut.Name = category.Name.Trim();
            mevcut.Description = category.Description;
            _categoryDal.Update(mevcut);
            return new SuccessResult("Kategori güncellendi.");
        }

        public IResult Delete(int categoryId)
        {
            var kategori = _categoryDal.Get(c => c.Id == categoryId);
            if (kategori == null) return new ErrorResult("Kategori bulunamadı.");

            var urunSayisi = _productDal.GetAll(p => p.CategoryId == categoryId).Count;
            if (urunSayisi > 0)
            {
                return new ErrorResult($"Bu kategoride {urunSayisi} ürün var; önce ürünleri başka kategoriye taşıyın.");
            }

            _categoryDal.Delete(kategori);
            return new SuccessResult("Kategori silindi.");
        }

        public IDataResult<List<Category>> GetAll()
        {
            return new SuccessDataResult<List<Category>>(_categoryDal.GetAll(), "Kategoriler listelendi.");
        }
    }
}
