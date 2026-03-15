using Core.Utilities.Results;
using Entities.Concrete;

using System.Collections.Generic;

namespace Business.Abstract
{
    public interface IProductService
    {
        
        //  Hem Listeyi hem de "Başarılı-Başarısız" bilgisini döndür
        IDataResult<List<Product>> GetAll();

       
        //  Hem Ürünü hem de mesajı döndür
        IDataResult<Product> GetById(int productId);

       // IResult (Başarılı mı, Mesaj ne söyle)
        IResult Add(Product product);

        IResult Update(Product product);

      
        IResult Delete(Product product);
    }
}