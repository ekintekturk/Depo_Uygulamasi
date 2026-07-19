// Ortak onay modali: cirkin window.confirm yerine kullanilir.
// Kullanim:
//   const [onay, setOnay] = useState(null);
//   setOnay({
//     baslik: "Ürünü Sil",
//     mesaj: "Bu ürün kalıcı olarak silinecek. Emin misiniz?",
//     buton: "Evet, Sil",          // opsiyonel (varsayilan "Onayla")
//     renk: "danger",              // opsiyonel bootstrap rengi (varsayilan danger)
//     ikon: "bi-trash",            // opsiyonel bootstrap-icons sinifi
//     aksiyon: () => gercekSil(id),
//   });
//   <OnayModal ayar={onay} onKapat={() => setOnay(null)} />
import { useDil } from "../ceviri.jsx";

function OnayModal({ ayar, onKapat }) {
  const { t } = useDil();
  if (!ayar) return null;

  const renk = ayar.renk || "danger";

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
      onClick={onKapat}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header border-0 pb-0">
            <h6 className="modal-title fw-bold">
              <i className={`bi ${ayar.ikon || "bi-question-circle"} text-${renk} me-2`}></i>
              {ayar.baslik}
            </h6>
            <button type="button" className="btn-close" onClick={onKapat}></button>
          </div>
          <div className="modal-body pt-2">
            <p className="text-muted small mb-0">{ayar.mesaj}</p>
          </div>
          <div className="modal-footer border-0 pt-0">
            <button className="btn btn-sm btn-outline-secondary" onClick={onKapat}>
              {t("Vazgeç")}
            </button>
            <button
              className={`btn btn-sm btn-${renk}`}
              onClick={() => {
                ayar.aksiyon();
                onKapat();
              }}
            >
              {ayar.buton || t("Onayla")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OnayModal;
