using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Entities.Concrete
{
    public class StockMovement : BaseEntity
    {
        public int Id { get; set; }
        public int ProductId { get; set; }

        // Hareketi yapan , teslim alan veya zimmetlenen kişi
        public int UserId { get; set; }

        // Bu işleme onay veren amir/admin (opsiyonel oablir ondan dolayı int?)
        public int? SupervisorId { get; set; }

        // giriş çıkış zimmet düşüm ve iade gibi işlem türleri 
        public string MovementType { get; set; }

        public int Quantity { get; set; } // kaç adet işlem gördü
        public DateTime MovementDate { get; set; }//İşlem tarihi

        // Örnek Talep #15 onaylandı,personele teslim edildi
        public string Description { get; set; }
    }
}
