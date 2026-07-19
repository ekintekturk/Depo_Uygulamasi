import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Sayfalama, { dilimle } from "../components/Sayfalama";
import OnayModal from "../components/OnayModal";
import { useDil } from "../ceviri.jsx";
import { konumMetni, koridorlar } from "../konum.js";

function ProductsPage({ userRole }) {
  const { t } = useDil();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [koridorFiltre, setKoridorFiltre] = useState(""); // "" = tum koridorlar
  const [editData, setEditData] = useState(null); // duzenleme modali
  const [stokModal, setStokModal] = useState(null); // stok girisi (mal kabul) modali
  const [stokData, setStokData] = useState({ quantity: 1, note: "" });
  const [onay, setOnay] = useState(null); // silme onay modali
  const [sayfa, setSayfa] = useState(1);
  const SAYFA_BOYUTU = 8;

  const [formData, setFormData] = useState({
    name: "",
    stockQuantity: 0,
    price: 0,
    criticalLevel: 5,
    serialNumber: "",
    isDemirbas: false,
    categoryId: 0,
    aisle: "",
    shelf: "",
    bin: "",
  });

  const [requestData, setRequestData] = useState({
    productId: "",
    quantity: 1,
    note: "",
  });

  const handleAuthError = () => {
    toast.error(t("Oturum süreniz doldu veya yetkiniz reddedildi!"));
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const fetchProducts = () => {
    const token = localStorage.getItem("token");
    fetch("/api/Products/getall", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401 || res.status === 403) return handleAuthError();
        return res.json();
      })
      .then((result) => {
        if (result && result.success) setProducts(result.data);
      })
      .catch((err) => console.error("Ürünler getirilemedi:", err));
  };

  const fetchCategories = () => {
    fetch("/api/Categories/getall")
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result && result.success) setCategories(result.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Kategori id'sinden adini bulur (0 veya eslesme yoksa null)
  const kategoriAdi = (id) => categories.find((c) => c.id === id)?.name || null;

  const handleProductSubmit = (e) => {
    e.preventDefault();
    // Input'lar metin dondurur; API sayi bekleyen alanlari sayiya ceviriyoruz
    const payload = {
      ...formData,
      stockQuantity: parseInt(formData.stockQuantity, 10) || 0,
      price: parseFloat(formData.price) || 0,
      criticalLevel: parseInt(formData.criticalLevel, 10) || 5,
      categoryId: parseInt(formData.categoryId, 10) || 0,
    };
    fetch("/api/Products/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          fetchProducts();
          // Formu sıfırlarken isDemirbas'ı ve konum alanlarını da sıfırlıyoruz
          setFormData({
            name: "",
            stockQuantity: 0,
            price: 0,
            criticalLevel: 5,
            serialNumber: "",
            isDemirbas: false,
            categoryId: 0,
            aisle: "",
            shelf: "",
            bin: "",
          });
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      });
  };

  // --- URUN DUZENLEME ---
  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...editData,
      stockQuantity: parseInt(editData.stockQuantity, 10) || 0,
      price: parseFloat(editData.price) || 0,
      criticalLevel: parseInt(editData.criticalLevel, 10) || 5,
      categoryId: parseInt(editData.categoryId, 10) || 0,
    };
    fetch("/api/Products/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setEditData(null);
          fetchProducts();
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("Güncelleme sırasında bir hata oluştu.")));
  };

  const handleDelete = (id) => {
    const token = localStorage.getItem("token");
    fetch(`/api/Products/delete?id=${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401 || res.status === 403) return handleAuthError();
        return res.json();
      })
      .then((result) => {
        if (result && result.success) {
          toast.success(result.message);
          fetchProducts();
        } else if (result) {
          // Or. gecmisi olan urunun silinmesi backend tarafindan engellenir
          toast.error(result.message);
        }
      });
  };

  // --- STOK GIRISI (MAL KABUL) ---
  // Duzenlemeden farki: stok degistirilmez, uzerine EKLENIR ve TIF'e islenir.
  const handleStokGirisi = (e) => {
    e.preventDefault();
    fetch("/api/Products/addstock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: stokModal.id,
        quantity: parseInt(stokData.quantity, 10) || 0,
        note: stokData.note,
      }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setStokModal(null);
          fetchProducts();
        } else {
          toast.error("Hata: " + result.message);
        }
      })
      .catch(() => toast.error(t("Stok girişi sırasında bir hata oluştu.")));
  };

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const payload = {
      productId: parseInt(requestData.productId, 10),
      quantity: parseInt(requestData.quantity, 10),
      note: requestData.note,
    };
    fetch("/api/StockRequests/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setRequestData({ productId: "", quantity: 1, note: "" });
        } else toast.error(t("Hata: ") + result.message);
      });
  };

  // Ad / seri no / KONUM uzerinden anlik arama + koridor filtresi
  const filteredProducts = products.filter((p) => {
    if (koridorFiltre && p.aisle !== koridorFiltre) return false;
    const havuz = `${p.name} ${p.serialNumber || ""} ${konumMetni(p) || ""}`;
    return havuz
      .toLocaleLowerCase("tr")
      .includes(search.toLocaleLowerCase("tr"));
  });
  const gorunenUrunler = dilimle(filteredProducts, sayfa, SAYFA_BOYUTU);
  const mevcutKoridorlar = koridorlar(products);

  return (
    <div className="row">
      <div className="col-12 mb-4">
        <h3 className="text-dark border-bottom pb-2">
          <i className="bi bi-box-seam me-2"></i>
          {t("Ürünler ve Stok Yönetimi")}
        </h3>
      </div>

      <div className="col-md-4">
        <div className="card shadow-sm mb-4 border-primary">
          <div className="card-header bg-primary text-white fw-bold">
            {t("Malzeme Talep Et")}
          </div>
          <div className="card-body">
            <form onSubmit={handleRequestSubmit}>
              <select
                className="form-select mb-2"
                value={requestData.productId}
                onChange={(e) =>
                  setRequestData({ ...requestData, productId: e.target.value })
                }
                required
              >
                <option value="">{t("-- Ürün Seçin --")}</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({t("Stok")}: {p.stockQuantity}){" "}
                    {p.isDemirbas ? ` - [${t("Demirbaş")}]` : ""}
                  </option>
                ))}
              </select>
              <input
                type="number"
                className="form-control mb-2"
                placeholder={t("Adet")}
                min="1"
                value={requestData.quantity}
                onChange={(e) =>
                  setRequestData({ ...requestData, quantity: e.target.value })
                }
                required
              />
              <textarea
                className="form-control mb-2"
                placeholder={t("Gerekçe / Not")}
                rows="2"
                value={requestData.note}
                onChange={(e) =>
                  setRequestData({ ...requestData, note: e.target.value })
                }
              />
              <button className="btn btn-primary w-100">
                {t("Talep Gönder")}
              </button>
            </form>
          </div>
        </div>

        {userRole === "Admin" && (
          <div className="card shadow-sm border-success">
            <div className="card-header bg-success text-white fw-bold">
              {t("Yeni Ürün Ekle")}
            </div>
            <div className="card-body">
              <form onSubmit={handleProductSubmit}>
                <input
                  className="form-control mb-2"
                  placeholder={t("Ad")}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
                <input
                  className="form-control mb-2"
                  placeholder={t("Seri No (Varsa)")}
                  value={formData.serialNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, serialNumber: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder={t("Stok Adedi")}
                  value={formData.stockQuantity}
                  onChange={(e) =>
                    setFormData({ ...formData, stockQuantity: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder={t("Birim Fiyat")}
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                />

                <select
                  className="form-select mb-2"
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                >
                  <option value={0}>{t("Kategori seçin (opsiyonel)")}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* DEPO KONUMU: Koridor / Raf / Göz */}
                <label className="form-label small fw-bold text-secondary mb-1">
                  <i className="bi bi-geo-alt me-1"></i>
                  {t("Depo Konumu (opsiyonel)")}
                </label>
                <div className="row g-1 mb-2">
                  <div className="col-4">
                    <input
                      className="form-control"
                      placeholder={t("Koridor")}
                      maxLength={10}
                      value={formData.aisle}
                      onChange={(e) =>
                        setFormData({ ...formData, aisle: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-4">
                    <input
                      className="form-control"
                      placeholder={t("Raf")}
                      maxLength={10}
                      value={formData.shelf}
                      onChange={(e) =>
                        setFormData({ ...formData, shelf: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-4">
                    <input
                      className="form-control"
                      placeholder={t("Göz")}
                      maxLength={10}
                      value={formData.bin}
                      onChange={(e) =>
                        setFormData({ ...formData, bin: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* 2. CHECKBOX EKLENDİ */}
                <div className="form-check mb-3 text-start mt-2 border p-2 rounded bg-light">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="isDemirbasCheck"
                    checked={formData.isDemirbas}
                    onChange={(e) =>
                      setFormData({ ...formData, isDemirbas: e.target.checked })
                    }
                  />
                  <label
                    className="form-check-label text-dark fw-bold"
                    htmlFor="isDemirbasCheck"
                  >
                    <i className="bi bi-tag me-1"></i>
                    {t("Zimmetlenebilir Demirbaş")}
                  </label>
                </div>

                <button className="btn btn-success w-100">
                  {t("Ürünü Kaydet")}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      <div className="col-md-8">
        <div className="card shadow-sm">
          <div className="p-3 border-bottom d-flex gap-2 flex-wrap align-items-center">
            <div
              className="input-group flex-grow-1"
              style={{ maxWidth: "320px" }}
            >
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder={t("Ürün, seri no veya konum ara...")}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSayfa(1); // arama degisince ilk sayfaya don
                }}
              />
            </div>
            {mevcutKoridorlar.length > 0 && (
              <div className="input-group" style={{ maxWidth: "210px" }}>
                <span className="input-group-text bg-white border-end-0">
                  <i className="bi bi-geo-alt text-muted"></i>
                </span>
                <select
                  className="form-select border-start-0"
                  value={koridorFiltre}
                  onChange={(e) => {
                    setKoridorFiltre(e.target.value);
                    setSayfa(1);
                  }}
                >
                  <option value="">{t("Tüm koridorlar")}</option>
                  {mevcutKoridorlar.map((k) => (
                    <option key={k} value={k}>
                      {t("Koridor")} {k}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="table-responsive">
          <table className="table table-striped table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>{t("Ürün Adı & Türü")}</th>
                <th>{t("Stok Durumu")}</th>
                <th>{t("Fiyat")}</th>
                {userRole === "Admin" && <th>{t("İşlem")}</th>}
              </tr>
            </thead>
            <tbody>
              {gorunenUrunler.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span className="fw-bold">{p.name}</span> <br />
                    <small className="text-muted">
                      SN: {p.serialNumber || t("Yok")}
                    </small>{" "}
                    <br />
                    {/* 3. TABLODA ROZET (BADGE) GÖSTERİMİ */}
                    {p.isDemirbas ? (
                      <span className="badge bg-warning text-dark mt-1 me-1">
                        <i className="bi bi-tag me-1"></i>
                        {t("Demirbaş")}
                      </span>
                    ) : (
                      <span className="badge bg-info text-dark mt-1 me-1">
                        <i className="bi bi-box me-1"></i>
                        {t("Sarf Malzemesi")}
                      </span>
                    )}
                    {kategoriAdi(p.categoryId) && (
                      <span className="badge bg-light text-secondary border mt-1">
                        {kategoriAdi(p.categoryId)}
                      </span>
                    )}
                    <br />
                    {/* DEPO KONUMU ROZETI */}
                    {konumMetni(p, t) ? (
                      <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 mt-1">
                        <i className="bi bi-geo-alt-fill me-1"></i>
                        {konumMetni(p, t)}
                      </span>
                    ) : (
                      <span className="badge bg-light text-muted border mt-1">
                        <i className="bi bi-geo-alt me-1"></i>
                        {t("Konumsuz")}
                      </span>
                    )}
                  </td>
                  <td>
                    {/* Dashboard ile AYNI kural: stok esige esit veya altindaysa kritik.
                        Ara durum: esigin 2 katina inince sari "azaliyor" uyarisi. */}
                    <span
                      className={`badge ${
                        p.stockQuantity <= p.criticalLevel
                          ? "bg-danger"
                          : p.stockQuantity <= p.criticalLevel * 2
                            ? "bg-warning text-dark"
                            : "bg-success"
                      } fs-6`}
                      title={
                        p.stockQuantity <= p.criticalLevel
                          ? t("Kritik seviyede — acil tedarik gerekli")
                          : p.stockQuantity <= p.criticalLevel * 2
                            ? t("Azalıyor — kritik eşiğe yaklaşıyor")
                            : t("Güvenli stok seviyesi")
                      }
                    >
                      {p.stockQuantity}
                    </span>
                    <small className="text-muted d-block mt-1">
                      {t("eşik")}: {p.criticalLevel}
                    </small>
                  </td>
                  <td>{p.price} ₺</td>
                  {userRole === "Admin" && (
                    <td>
                      <div className="btn-group">
                        <button
                          onClick={() => {
                            setStokData({ quantity: 1, note: "" });
                            setStokModal(p);
                          }}
                          className="btn btn-sm btn-outline-success"
                          title={t("Stok girişi (mal kabul)")}
                        >
                          <i className="bi bi-box-arrow-in-down"></i>
                        </button>
                        <button
                          onClick={() => setEditData({ ...p })}
                          className="btn btn-sm btn-outline-primary"
                          title={t("Düzenle")}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          onClick={() =>
                            setOnay({
                              baslik: t("Ürünü Sil"),
                              mesaj: `"${p.name}" ${t("kalıcı olarak silinecek. (Zimmet/talep/TİF geçmişi olan ürünler kayıt bütünlüğü için silinemez.)")}`,
                              buton: t("Evet, Sil"),
                              ikon: "bi-trash",
                              aksiyon: () => handleDelete(p.id),
                            })
                          }
                          className="btn btn-sm btn-outline-danger"
                          title={t("Sil")}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={userRole === "Admin" ? 4 : 3}
                    className="text-center py-4 text-muted"
                  >
                    {search
                      ? t("Aramanızla eşleşen ürün bulunamadı.")
                      : t("Kayıtlı ürün bulunmamaktadır.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
          <Sayfalama
            toplam={filteredProducts.length}
            sayfa={sayfa}
            boyut={SAYFA_BOYUTU}
            onSayfa={setSayfa}
          />
        </div>
      </div>

      <OnayModal ayar={onay} onKapat={() => setOnay(null)} />

      {/* STOK GIRISI (MAL KABUL) MODALI */}
      {stokModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setStokModal(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-box-arrow-in-down text-success me-2"></i>
                  {t("Stok Girişi")} — {stokModal.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setStokModal(null)}
                ></button>
              </div>
              <form onSubmit={handleStokGirisi}>
                <div className="modal-body">
                  <div className="alert alert-light border small mb-3">
                    {t("Mevcut stok")}:{" "}
                    <strong>
                      {stokModal.stockQuantity} {t("adet")}
                    </strong>
                    {konumMetni(stokModal, t) && (
                      <>
                        {" · "}
                        <i className="bi bi-geo-alt-fill text-primary"></i>{" "}
                        <strong>{konumMetni(stokModal, t)}</strong>
                      </>
                    )}
                    .{" "}
                    {t(
                      'Girdiğiniz adet stoğun üzerine eklenir ve TİF geçmişine "Giriş" olarak işlenir.',
                    )}
                  </div>
                  <label className="form-label small fw-bold text-secondary">
                    {t("Giriş Adedi")}
                  </label>
                  <input
                    type="number"
                    className="form-control mb-2"
                    min="1"
                    required
                    value={stokData.quantity}
                    onChange={(e) =>
                      setStokData({ ...stokData, quantity: e.target.value })
                    }
                  />
                  <label className="form-label small fw-bold text-secondary">
                    {t("Açıklama (opsiyonel)")}
                  </label>
                  <input
                    className="form-control"
                    placeholder={t("Örn: Satın alma — Fatura No: 2026/154")}
                    value={stokData.note}
                    onChange={(e) =>
                      setStokData({ ...stokData, note: e.target.value })
                    }
                  />
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setStokModal(null)}
                  >
                    {t("Vazgeç")}
                  </button>
                  <button type="submit" className="btn btn-success">
                    <i className="bi bi-box-arrow-in-down me-1"></i>
                    {t("Stoğa Ekle")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* URUN DUZENLEME MODALI */}
      {editData && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setEditData(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-pencil-square me-2"></i>
                  {t("Ürünü Düzenle")}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditData(null)}
                ></button>
              </div>
              <form onSubmit={handleUpdateSubmit}>
                <div className="modal-body">
                  <label className="form-label small fw-bold text-secondary">
                    {t("Ürün Adı")}
                  </label>
                  <input
                    className="form-control mb-2"
                    required
                    value={editData.name}
                    onChange={(e) =>
                      setEditData({ ...editData, name: e.target.value })
                    }
                  />
                  <label className="form-label small fw-bold text-secondary">
                    {t("Seri No")}
                  </label>
                  <input
                    className="form-control mb-2"
                    value={editData.serialNumber || ""}
                    onChange={(e) =>
                      setEditData({ ...editData, serialNumber: e.target.value })
                    }
                  />
                  <div className="row g-2">
                    <div className="col-4">
                      <label className="form-label small fw-bold text-secondary">
                        {t("Stok")}
                      </label>
                      <input
                        type="number"
                        className="form-control mb-2"
                        value={editData.stockQuantity}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            stockQuantity: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small fw-bold text-secondary">
                        {t("Fiyat")}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control mb-2"
                        value={editData.price}
                        onChange={(e) =>
                          setEditData({ ...editData, price: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small fw-bold text-secondary">
                        {t("Kritik Seviye")}
                      </label>
                      <input
                        type="number"
                        className="form-control mb-2"
                        value={editData.criticalLevel}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            criticalLevel: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <label className="form-label small fw-bold text-secondary">
                    {t("Kategori")}
                  </label>
                  <select
                    className="form-select mb-2"
                    value={editData.categoryId || 0}
                    onChange={(e) =>
                      setEditData({ ...editData, categoryId: e.target.value })
                    }
                  >
                    <option value={0}>{t("Kategorisiz")}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  {/* DEPO KONUMU: Koridor / Raf / Göz */}
                  <label className="form-label small fw-bold text-secondary">
                    <i className="bi bi-geo-alt me-1"></i>
                    {t("Depo Konumu")}
                  </label>
                  <div className="row g-2 mb-1">
                    <div className="col-4">
                      <input
                        className="form-control"
                        placeholder={t("Koridor")}
                        maxLength={10}
                        value={editData.aisle || ""}
                        onChange={(e) =>
                          setEditData({ ...editData, aisle: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-4">
                      <input
                        className="form-control"
                        placeholder={t("Raf")}
                        maxLength={10}
                        value={editData.shelf || ""}
                        onChange={(e) =>
                          setEditData({ ...editData, shelf: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-4">
                      <input
                        className="form-control"
                        placeholder={t("Göz")}
                        maxLength={10}
                        value={editData.bin || ""}
                        onChange={(e) =>
                          setEditData({ ...editData, bin: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="form-check mt-2">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="editDemirbas"
                      checked={editData.isDemirbas}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          isDemirbas: e.target.checked,
                        })
                      }
                    />
                    <label
                      className="form-check-label fw-bold"
                      htmlFor="editDemirbas"
                    >
                      <i className="bi bi-tag me-1"></i>
                      {t("Zimmetlenebilir Demirbaş")}
                    </label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setEditData(null)}
                  >
                    {t("Vazgeç")}
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {t("Değişiklikleri Kaydet")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default ProductsPage;
