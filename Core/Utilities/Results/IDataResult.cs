namespace Core.Utilities.Results
{
    // Veri döndüren işlemler için (Listele, Getir)
    // T: Hangi tip veri döneceğini belirtir (List<Product>, Product vs.)
    public interface IDataResult<T> : IResult
    {
        T Data { get; }
    }
}