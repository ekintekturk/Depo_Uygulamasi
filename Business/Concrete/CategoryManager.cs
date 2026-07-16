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

        public CategoryManager(ICategoryDal categoryDal)
        {
            _categoryDal = categoryDal;
        }

        public IResult Add(Category category)
        {
            if (string.IsNullOrWhiteSpace(category.Name) || category.Name.Trim().Length < 2)
            {
                return new ErrorResult("Kategori adı en az 2 karakter olmalıdır.");
            }
            if (category.Name.Length > 60)
            {
                return new ErrorResult("Kategori adı en fazla 60 karakter olabilir.");
            }
            if (MetinBekcisi.UygunsuzMu(category.Name))
            {
                return new ErrorResult("Kategori adında uygunsuz ifade tespit edildi.");
            }

            category.CreatedDate = DateTime.UtcNow;
            _categoryDal.Add(category);
            return new SuccessResult("Kategori başarıyla eklendi.");
        }

        public IDataResult<List<Category>> GetAll()
        {
            return new SuccessDataResult<List<Category>>(_categoryDal.GetAll(), "Kategoriler listelendi.");
        }
    }
}
