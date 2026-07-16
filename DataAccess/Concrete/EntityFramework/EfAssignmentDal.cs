using Core.DataAccess.Concrete.EntityFramework;
using DataAccess.Abstract;
using Entities.Concrete;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.Concrete.EntityFramework
{
   public class EfAssignmentDal : EfEntityRepositoryBase<Assignment, MinistryContext>, IAssignmentDal
    {
        public EfAssignmentDal(MinistryContext context) : base(context)
        {
        }
    }
}
