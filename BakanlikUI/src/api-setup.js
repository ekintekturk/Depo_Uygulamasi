import toast from "react-hot-toast";

// Tum fetch cagrilari icin merkezi bekci:
// 1) /api/ istekleri icin Authorization header'ini otomatik ekler
//    (sayfalarda unutulsa bile istek tokensiz gitmez)
// 2) Token suresi dolmussa (401) kullaniciyi kibarca girise dondurur
const orijinalFetch = window.fetch;
let yonlendiriliyor = false;

window.fetch = async (girdi, ayarlar = {}) => {
  const url = typeof girdi === "string" ? girdi : girdi.url;
  const apiIstegi = url.startsWith("/api/");
  const token = localStorage.getItem("token");

  if (apiIstegi && token) {
    // Sayfanin kendi header'lari varsa onlar oncelikli kalir
    ayarlar.headers = {
      Authorization: `Bearer ${token}`,
      ...(ayarlar.headers || {}),
    };
  }

  const cevap = await orijinalFetch(girdi, ayarlar);

  if (apiIstegi && cevap.status === 401 && token && !yonlendiriliyor) {
    yonlendiriliyor = true;
    const dil = localStorage.getItem("dil"); // dil tercihi oturumdan bagimsiz yasar
    localStorage.clear();
    if (dil) localStorage.setItem("dil", dil);
    toast.error(
      dil === "en"
        ? "Your session has expired, please sign in again."
        : "Oturum süreniz doldu, lütfen tekrar giriş yapın.",
    );
    setTimeout(() => {
      window.location.href = "/";
    }, 1200);
  }

  return cevap;
};
