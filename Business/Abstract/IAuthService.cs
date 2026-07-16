using Core.helper;
using Core.Utilities.Results;
using Entities.DTO;


public interface IAuthService
{
    AccessToken Register(UserForRegisterDto userForRegisterDto);
    AccessToken Login(LoginDto loginDto);
    // Artık AppUser dönmüyoruz, direkt TOKEN dönüyoruz!

    // Giriş yapmış kullanıcının kendi şifresini değiştirmesi
    IResult ChangePassword(int userId, ChangePasswordDto dto);
}