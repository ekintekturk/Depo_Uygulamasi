using Core.Utilities.Results;
using Entities.Concrete;
using System.Collections.Generic;

namespace Business.Abstract
{
    public interface IStockRequestService
    {
        IResult ForwardToAdmin(int requestId);
        IResult Add(StockRequest request,int requestingUserId);
        IDataResult<List<StockRequest>> GetAll();
        IDataResult<List<StockRequest>> GetBySupervisor(int supervisorId);
        // Personelin KENDI taleplerini gormesi icin ("Taleplerim" sayfasi)
        IDataResult<List<StockRequest>> GetByRequester(int userId);
        // void Update(StockRequest request); // Onaylama işlemi burada olacak

        //İş kuralı gerektiren özet metotlar :D
        IResult Approve(int requestId);
        IResult Reject(int requestId, string rejectReason);
        // Talep sahibinin bekleyen talebini geri cekmesi (Status=-2)
        IResult Cancel(int requestId, int userId);
    }
}