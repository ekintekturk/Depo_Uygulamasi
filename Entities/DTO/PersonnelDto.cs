namespace Entities.DTO
{
    // Personel listelemek icin guvenli DTO:
    // PasswordHash/Salt gibi hassas alanlar ASLA disari cikmaz.
    public class PersonnelDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Role { get; set; }
        public int? SupervisorId { get; set; }
        public bool Status { get; set; }
    }
}
