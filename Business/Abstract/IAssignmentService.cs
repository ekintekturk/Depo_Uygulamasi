using Core.Utilities.Results;
using Entities.Concrete;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Business.Abstract
{
    public interface IAssignmentService
    {
        IResult Add(Assignment assignment);
        IDataResult<List<Assignment>> GetAll();

        // İleride "Bu personelin üzerinde hangi cihazlar var?" sayfasını yaparken hayat kurtaracak:
        IDataResult<List<Assignment>> GetActiveAssignmentsByUser(int userId);

        IResult ReturnAssignment(int assignmentId);
    }
}

