using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Business.Kurallar
{
    // Serbest metin alanlari icin merkezi bekci:
    // Kufur/hakaret iceren girisler daha veritabanina inmeden burada durdurulur.
    // Not: Liste bilerek "net" kufurlerle sinirli tutuldu; gunluk kelimelere
    // (or. "malzeme", "klasik", "goturmek") yanlis alarm vermemesi icin
    // eslesme kelime bazinda yapilir.
    public static class MetinBekcisi
    {
        // Tam kelime olarak yasak (kisa oldugu icin "baslar" denetimi yanlis alarm verirdi)
        private static readonly HashSet<string> TamYasakli = new HashSet<string>
        {
            "amk", "aq", "sik", "got", "oc", "mq", "awk"
        };

        // Kelimenin BASI bu koklerden biriyse yasak ("siktir" yakalanir, "klasik" yakalanmaz).
        // ONEMLI: 'ı' ile 'i' BILEREK ayri tutulur — "sıkıcı", "sıkıştı", "sıktım" gibi
        // masum depo kelimeleri kufur sanilmasin diye. Kufur yazan zaten noktali 'i' kullanir;
        // her iki yazimi da gorulen kokler icin iki varyant listede.
        private static readonly string[] YasakliKokler =
        {
            "amcik", "amcık", "amina", "amına", "anani", "ananı",
            "orospu", "oruspu", "kahpe", "kaltak", "surtuk", "sürtük",
            "pezevenk", "gavat", "yavsak", "ibne", "pic",
            "yarak", "yarrak", "yaraq",
            // sik* ailesi BILEREK dar tutuldu: Turkce karaktersiz (ASCII) yazimda
            // "sikisti" (sıkıştı), "sikici" (sıkıcı), "sikinti" (sıkıntı), "sikti" (sıktı)
            // gibi cok yaygin masum kelimeler bu koklerle cakisiyor. Sadece ASCII'de bile
            // neredeyse hep kufur olan bicimler listede:
            "siktir", "sikey", "siker", "sikik", "sikko",
            "godos", "gotver", "dallama", "dangalak", "gerizekal", "serefsiz", "pust"
        };

        // Turkce karakterleri sadelestirir + rakam/isaretle maskelenmis harfleri geri cevirir
        // (or. "s1kt1r", "0rospu", "p!c" gibi denemeleri de yakalar).
        // 'ı' bilincli olarak 'i'ye cevrilmez (ustteki nota bak).
        private static string HarfeIndirge(char c)
        {
            switch (char.ToLowerInvariant(c))
            {
                case 'î': case '1': case '!': case 'i': return "i";
                case 'ğ': case 'g': return "g";
                case 'ü': case 'û': case 'u': return "u";
                case 'ş': case '$': case '5': case 's': return "s";
                case 'ö': case '0': case 'o': return "o";
                case 'ç': case 'c': return "c";
                case '@': case '4': case 'â': case 'a': return "a";
                case '3': case 'e': return "e";
                case '7': case 't': return "t";
                case 'q': return "q";
                default:
                    return char.IsLetter(c) ? char.ToLowerInvariant(c).ToString() : " ";
            }
        }

        private static IEnumerable<string> KelimelereAyir(string metin)
        {
            var temiz = new StringBuilder(metin.Length);
            foreach (var c in metin) temiz.Append(HarfeIndirge(c));
            return temiz
                .ToString()
                .Split(' ', StringSplitOptions.RemoveEmptyEntries);
        }

        // Uzatilmis harfleri teklestirir: "siiiktir" -> "siktir"
        private static string TekrarlariSil(string kelime)
        {
            var sb = new StringBuilder(kelime.Length);
            char onceki = '\0';
            foreach (var c in kelime)
            {
                if (c != onceki) sb.Append(c);
                onceki = c;
            }
            return sb.ToString();
        }

        public static bool UygunsuzMu(string metin)
        {
            if (string.IsNullOrWhiteSpace(metin)) return false;

            foreach (var ham in KelimelereAyir(metin))
            {
                var kelime = TekrarlariSil(ham);
                if (TamYasakli.Contains(kelime) || TamYasakli.Contains(ham)) return true;
                if (YasakliKokler.Any(kok => kelime.StartsWith(kok) || ham.StartsWith(kok))) return true;
            }
            return false;
        }

        // Birden fazla alani tek cagriyla denetler; sorunlu alanin adini doner (yoksa null).
        // Kullanim: var hata = MetinBekcisi.UygunsuzAlanBul(("Ürün adı", name), ("Not", note));
        public static string UygunsuzAlanBul(params (string Ad, string Deger)[] alanlar)
        {
            foreach (var alan in alanlar)
            {
                if (UygunsuzMu(alan.Deger)) return alan.Ad;
            }
            return null;
        }
    }
}
