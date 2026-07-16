using Business.Abstract;
using Business.Kurallar;
using Core.helper;
using Core.Utilities.Results;
using DataAccess.Abstract;
using Entities.Concrete;
using Entities.DTO;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Business.Concrete
{
    public class AppUserManager : IAppUserService
    {
        private readonly IAppUserDal _appUserDal;

        public AppUserManager(IAppUserDal appUserDal)
        {
            _appUserDal = appUserDal;
        }

        // Personel listesi: hash/salt gibi hassas alanlar disari cikmadan
        public IDataResult<List<PersonnelDto>> GetAllPersonnel()
        {
            var liste = _appUserDal.GetAll()
                .Select(u => new PersonnelDto
                {
                    Id = u.Id,
                    FullName = u.FullName,
                    Email = u.Email,
                    Role = u.Role,
                    SupervisorId = u.SupervisorId,
                    Status = u.Status
                })
                .ToList();

            return new SuccessDataResult<List<PersonnelDto>>(liste, "Personel listelendi.");
        }

        // Admin'in arayuzden yeni personel olusturmasi
        public IResult AddPersonnel(PersonnelForCreateDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName) || dto.FullName.Trim().Length < 3)
                return new ErrorResult("Ad Soyad en az 3 karakter olmalıdır.");

            if (string.IsNullOrWhiteSpace(dto.Email) || !dto.Email.Contains("@"))
                return new ErrorResult("Geçerli bir e-posta adresi giriniz.");

            if (string.IsNullOrWhiteSpace(dto.Password) || dto.Password.Length < 6)
                return new ErrorResult("Şifre en az 6 karakter olmalıdır.");

            var gecerliRoller = new[] { "Admin", "Supervisor", "User" };
            if (!gecerliRoller.Contains(dto.Role))
                return new ErrorResult("Geçersiz rol seçimi.");

            if (MetinBekcisi.UygunsuzMu(dto.FullName))
                return new ErrorResult("Ad Soyad alanında uygunsuz ifade tespit edildi.");

            var mevcut = _appUserDal.Get(u => u.Email == dto.Email);
            if (mevcut != null)
                return new ErrorResult("Bu e-posta adresi zaten kayıtlı.");

            HashingHelper.CreatePasswordHash(dto.Password, out var passwordHash, out var passwordSalt);

            var user = new AppUser
            {
                FullName = dto.FullName.Trim(),
                Email = dto.Email.Trim(),
                PasswordHash = passwordHash,
                PasswordSalt = passwordSalt,
                Role = dto.Role,
                SupervisorId = dto.SupervisorId,
                Status = true,
                CreatedDate = DateTime.UtcNow
            };

            _appUserDal.Add(user);
            return new SuccessResult("Personel başarıyla oluşturuldu.");
        }

        // Admin'in mevcut personeli duzenlemesi: ad, rol, amir, aktif/pasif.
        // requesterId = islemi yapan admin (kendi hesabini kilitlemesin diye)
        public IResult UpdatePersonnel(PersonnelForUpdateDto dto, int requesterId)
        {
            var user = _appUserDal.Get(u => u.Id == dto.Id);
            if (user == null)
                return new ErrorResult("Personel bulunamadı.");

            if (string.IsNullOrWhiteSpace(dto.FullName) || dto.FullName.Trim().Length < 3)
                return new ErrorResult("Ad Soyad en az 3 karakter olmalıdır.");

            if (MetinBekcisi.UygunsuzMu(dto.FullName))
                return new ErrorResult("Ad Soyad alanında uygunsuz ifade tespit edildi.");

            var gecerliRoller = new[] { "Admin", "Supervisor", "User" };
            if (!gecerliRoller.Contains(dto.Role))
                return new ErrorResult("Geçersiz rol seçimi.");

            // Guvenlik: admin kendi hesabini pasiflestiremez veya rolunu dusuremez;
            // yoksa sistemde yonetici kalmayabilir.
            if (dto.Id == requesterId && (!dto.Status || dto.Role != "Admin"))
                return new ErrorResult("Kendi hesabınızı pasifleştiremez veya rolünüzü düşüremezsiniz.");

            if (dto.SupervisorId == dto.Id)
                return new ErrorResult("Personel kendi amiri olamaz.");

            if (dto.SupervisorId.HasValue)
            {
                var amir = _appUserDal.Get(u => u.Id == dto.SupervisorId.Value);
                if (amir == null || (amir.Role != "Supervisor" && amir.Role != "Admin"))
                    return new ErrorResult("Seçilen amir bulunamadı veya amir yetkisine sahip değil.");
            }

            user.FullName = dto.FullName.Trim();
            user.Role = dto.Role;
            user.SupervisorId = dto.SupervisorId;
            user.Status = dto.Status;
            _appUserDal.Update(user);

            return new SuccessResult(dto.Status
                ? "Personel bilgileri güncellendi."
                : "Personel bilgileri güncellendi ve hesap pasifleştirildi (giriş yapamaz).");
        }

        // Admin'in sifresini unutan personele yeni gecici sifre belirlemesi.
        // Personel sonra Hesabim > Sifre Degistir ile kendi sifresini secer.
        public IResult ResetPassword(ResetPasswordDto dto)
        {
            var user = _appUserDal.Get(u => u.Id == dto.UserId);
            if (user == null)
                return new ErrorResult("Personel bulunamadı.");

            if (string.IsNullOrWhiteSpace(dto.NewPassword) || dto.NewPassword.Length < 6)
                return new ErrorResult("Yeni şifre en az 6 karakter olmalıdır.");

            HashingHelper.CreatePasswordHash(dto.NewPassword, out var hash, out var salt);
            user.PasswordHash = hash;
            user.PasswordSalt = salt;
            _appUserDal.Update(user);

            return new SuccessResult($"{user.FullName} için yeni geçici şifre belirlendi. Personel ilk girişte Hesabım'dan değiştirebilir.");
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