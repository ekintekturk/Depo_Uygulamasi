using Entities.Concrete;
using System.Collections.Generic;

namespace Business.Abstract
{
    public interface IAppUserService
    {
        List<AppUser> GetAll();
        //AppUser GetBySicilNo(string sicilNo); // Özel metod: Sicil No ile bulma
        void Add(AppUser appUser);
        void Update(AppUser appUser);
        void Delete(AppUser appUser);
    }
}