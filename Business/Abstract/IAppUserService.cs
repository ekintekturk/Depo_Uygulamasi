using Core.Utilities.Results;
using Entities.Concrete;
using Entities.DTO;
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

        // Personel yönetimi (hassas alan sızdırmayan DTO'larla)
        IDataResult<List<PersonnelDto>> GetAllPersonnel();
        IResult AddPersonnel(PersonnelForCreateDto dto);
        IResult UpdatePersonnel(PersonnelForUpdateDto dto, int requesterId);
        IResult ResetPassword(ResetPasswordDto dto);
    }
}