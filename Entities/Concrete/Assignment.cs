using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Entities.Concrete
{
    public partial class Assignment :BaseEntity
    {
        public int Id { get; set; }
        public int ProductId { get; set; }

        public int UserId { get; set; }

        public DateTime? AssignedDate { get; set; }
        public DateTime? ReturnDate { get; set;}

        public bool IsActive { get; set; }
        public string SerialNumber { get; set; }



    }
}
