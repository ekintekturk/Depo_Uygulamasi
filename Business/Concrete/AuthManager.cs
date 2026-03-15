using Business.Abstract;
using Core.helper; // Namespace ismine dikkat (büyük/küçük harf)
using DataAccess.Abstract;
using Entities.Concrete;
using Entities.DTO;
using Microsoft.Extensions.Configuration;
using System;

public class AuthManager : IAuthService
{
    private readonly IAppUserDal _userDal;
    private readonly TokenHelper _tokenHelper;

    public AuthManager(IAppUserDal userDal, IConfiguration configuration)
    {
        _userDal = userDal;
        _tokenHelper = new TokenHelper(configuration);
    }

    public AccessToken Register(UserForRegisterDto userForRegisterDto)
    {
        // KONTROL: Bu mail adresiyle kayıtlı biri var mı?
        var userToCheck = _userDal.Get(u => u.Email == userForRegisterDto.Email);
        if (userToCheck != null)
        {
            throw new Exception("Bu kullanıcı zaten mevcut!");
        }

        byte[] passwordHash, passwordSalt;
        HashingHelper.CreatePasswordHash(userForRegisterDto.Password, out passwordHash, out passwordSalt);

        var user = new AppUser
        {
            Email = userForRegisterDto.Email,
            FullName = userForRegisterDto.FullName,
            PasswordHash = passwordHash,
            PasswordSalt = passwordSalt,
            Status = true,
            CreatedDate = DateTime.UtcNow,

            
            // Yeni kayıt olan herkese varsayılan "User" rolü veriyoruz.
            // Bunu vermezsek veritabanında NULL kalır, yine 403 yersin.
            Role = "User"
        };

        _userDal.Add(user);
        return _tokenHelper.CreateToken(user);
    }

    public AccessToken Login(LoginDto loginDto)
    {
        // Kullanıcıyı veritabanından çek (Role bilgisi de dolu gelecek)
        var user = _userDal.Get(u => u.Email == loginDto.Email);
        if (user == null) return null;

        if (!HashingHelper.VerifyPasswordHash(loginDto.Password, user.PasswordHash, user.PasswordSalt))
        {
            return null;
        }

        // TokenHelper burada user.Role'u okuyup token'a basacak
        return _tokenHelper.CreateToken(user);
    }
}