import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";

function ProductsPage({ userRole }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    stockQuantity: 0,
    price: 0,
    criticalLevel: 5,
    serialNumber: "",
    isDemirbas: false,
  });

  const [requestData, setRequestData] = useState({
    productId: "",
    quantity: 1,
    note: "",
  });

  const handleAuthError = () => {
    toast.error("Oturum süreniz doldu veya yetkiniz reddedildi!");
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

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleProductSubmit = (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    fetch("/api/Products/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(formData),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          fetchProducts();
          // Formu sıfırlarken isDemirbas'ı da sıfırlıyoruz
          setFormData({
            name: "",
            stockQuantity: 0,
            price: 0,
            criticalLevel: 5,
            serialNumber: "",
            isDemirbas: false,
          });
        } else {
          toast.error("Hata: " + result.message);
        }
      });
  };

  const handleDelete = (id) => {
    if (!window.confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;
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
        }
      });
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
        } else toast.error("Hata: " + result.message);
      });
  };

  // Ada veya seri numarasina gore anlik filtreleme
  const filteredProducts = products.filter((p) =>
    `${p.name} ${p.serialNumber || ""}`
      .toLocaleLowerCase("tr")
      .includes(search.toLocaleLowerCase("tr")),
  );

  return (
    <div className="row">
      <div className="col-12 mb-4">
        <h3 className="text-dark border-bottom pb-2">
          <i className="bi bi-box-seam me-2"></i>Ürünler ve Stok Yönetimi
        </h3>
      </div>

      <div className="col-md-4">
        <div className="card shadow-sm mb-4 border-primary">
          <div className="card-header bg-primary text-white fw-bold">
            Malzeme Talep Et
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
                <option value="">-- Ürün Seçin --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stok: {p.stockQuantity}){" "}
                    {p.isDemirbas ? " - [Demirbaş]" : ""}
                  </option>
                ))}
              </select>
              <input
                type="number"
                className="form-control mb-2"
                placeholder="Adet"
                min="1"
                value={requestData.quantity}
                onChange={(e) =>
                  setRequestData({ ...requestData, quantity: e.target.value })
                }
                required
              />
              <textarea
                className="form-control mb-2"
                placeholder="Gerekçe / Not"
                rows="2"
                value={requestData.note}
                onChange={(e) =>
                  setRequestData({ ...requestData, note: e.target.value })
                }
              />
              <button className="btn btn-primary w-100">Talep Gönder</button>
            </form>
          </div>
        </div>

        {userRole === "Admin" && (
          <div className="card shadow-sm border-success">
            <div className="card-header bg-success text-white fw-bold">
              Yeni Ürün Ekle
            </div>
            <div className="card-body">
              <form onSubmit={handleProductSubmit}>
                <input
                  className="form-control mb-2"
                  placeholder="Ad"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
                <input
                  className="form-control mb-2"
                  placeholder="Seri No (Varsa)"
                  value={formData.serialNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, serialNumber: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder="Stok Adedi"
                  value={formData.stockQuantity}
                  onChange={(e) =>
                    setFormData({ ...formData, stockQuantity: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder="Birim Fiyat"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                />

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
                    <i className="bi bi-tag me-1"></i>Zimmetlenebilir Demirbaş
                  </label>
                </div>

                <button className="btn btn-success w-100">Ürünü Kaydet</button>
              </form>
            </div>
          </div>
        )}
      </div>

      <div className="col-md-8">
        <div className="card shadow-sm">
          <div className="p-3 border-bottom">
            <div className="input-group" style={{ maxWidth: "320px" }}>
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Ürün veya seri no ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="table-responsive">
          <table className="table table-striped table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Ürün Adı & Türü</th>
                <th>Stok Durumu</th>
                <th>Fiyat</th>
                {userRole === "Admin" && <th>İşlem</th>}
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span className="fw-bold">{p.name}</span> <br />
                    <small className="text-muted">
                      SN: {p.serialNumber || "Yok"}
                    </small>{" "}
                    <br />
                    {/* 3. TABLODA ROZET (BADGE) GÖSTERİMİ */}
                    {p.isDemirbas ? (
                      <span className="badge bg-warning text-dark mt-1">
                        <i className="bi bi-tag me-1"></i>Demirbaş
                      </span>
                    ) : (
                      <span className="badge bg-info text-dark mt-1">
                        <i className="bi bi-box me-1"></i>Sarf Malzemesi
                      </span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge ${p.stockQuantity < p.criticalLevel ? "bg-danger" : "bg-success"} fs-6`}
                    >
                      {p.stockQuantity}
                    </span>
                  </td>
                  <td>{p.price} ₺</td>
                  {userRole === "Admin" && (
                    <td>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="btn btn-sm btn-outline-danger"
                      >
                        Sil
                      </button>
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
                      ? "Aramanızla eşleşen ürün bulunamadı."
                      : "Kayıtlı ürün bulunmamaktadır."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ProductsPage;
