using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Utilities.Results
{
    
    
        // Temel void işlemler için (Ekle, Sil, Güncelle)
        public interface IResult
        {
            bool Success { get; } // Başarılı mı?
            string Message { get; } // Mesaj ne?
        }
    }
