// Ortak sayfalama cubugu: tablolarin altina konur.
// Kullanim:
//   const [sayfa, setSayfa] = useState(1);
//   const gorunen = dilimle(liste, sayfa, 10);
//   <Sayfalama toplam={liste.length} sayfa={sayfa} boyut={10} onSayfa={setSayfa} />
// Filtre/arama degisince sayfayi 1'e cekmeyi unutma.

import { useDil } from "../ceviri.jsx";

export function dilimle(liste, sayfa, boyut) {
  return liste.slice((sayfa - 1) * boyut, sayfa * boyut);
}

function Sayfalama({ toplam, sayfa, boyut, onSayfa }) {
  const { t } = useDil();
  const sayfaSayisi = Math.ceil(toplam / boyut);
  if (sayfaSayisi <= 1) return null;

  // Cok sayfa varsa hepsini degil, aktif sayfanin cevresini goster: 1 … 4 5 6 … 12
  const numaralar = [];
  for (let i = 1; i <= sayfaSayisi; i++) {
    if (i === 1 || i === sayfaSayisi || Math.abs(i - sayfa) <= 1) {
      numaralar.push(i);
    } else if (numaralar[numaralar.length - 1] !== "…") {
      numaralar.push("…");
    }
  }

  return (
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 p-2 border-top bg-white">
      <small className="text-muted ms-2">
        {t("Toplam")} <strong>{toplam}</strong> {t("kayıt")} · {t("Sayfa")}{" "}
        {sayfa}/{sayfaSayisi}
      </small>
      <nav>
        <ul className="pagination pagination-sm mb-0 me-2">
          <li className={`page-item ${sayfa === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onSayfa(sayfa - 1)}>
              ‹
            </button>
          </li>
          {numaralar.map((n, i) =>
            n === "…" ? (
              <li key={`bosluk-${i}`} className="page-item disabled">
                <span className="page-link">…</span>
              </li>
            ) : (
              <li key={n} className={`page-item ${n === sayfa ? "active" : ""}`}>
                <button className="page-link" onClick={() => onSayfa(n)}>
                  {n}
                </button>
              </li>
            ),
          )}
          <li className={`page-item ${sayfa === sayfaSayisi ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onSayfa(sayfa + 1)}>
              ›
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default Sayfalama;
