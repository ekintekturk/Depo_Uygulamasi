using Business.Abstract;
using DataAccess.Abstract;
using Entities.Concrete;
using System.Collections.Generic;

namespace Business.Concrete
{
    public class AppUserManager : IAppUserService
    {
        private readonly IAppUserDal _appUserDal;

        public AppUserManager(IAppUserDal appUserDal)
        {
            _appUserDal = appUserDal;
        }

        public void Add(AppUser appUser)
        {
            _appUserDal.Add(appUser);
        }

        public void Delete(AppUser appUser)
        {
            _appUserDal.Delete(appUser);
        }

        public List<AppUser> GetAll()
        {
            return _appUserDal.GetAll();
        }

        //public AppUser GetBySicilNo(string sicilNo)
        //{
        //    // Özel filtreleme (LINQ)
        //    return _appUserDal.Get(u => u.SicilNo == sicilNo);
        //}

        public void Update(AppUser appUser)
        {
            _appUserDal.Update(appUser);
        }
    }
}