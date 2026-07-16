namespace Entities.DTO
{
    // Admin'in yeni personel olusturmasi icin gerekli bilgiler
    public class PersonnelForCreateDto
    {
        public string Email { get; set; }
        public string Password { get; set; }
        public string FullName { get; set; }
        public string Role { get; set; } // Admin / Supervisor / User
        public int? SupervisorId { get; set; }
    }
}
