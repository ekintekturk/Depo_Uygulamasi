using Core.helper;
using Entities.DTO;


public interface IAuthService
{
    AccessToken Register(UserForRegisterDto userForRegisterDto);
    AccessToken Login(LoginDto loginDto);
    // Artık AppUser dönmüyoruz, direkt TOKEN dönüyoruz!
}