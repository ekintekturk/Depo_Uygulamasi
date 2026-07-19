// Depo konumu yardimcilari (Koridor / Raf / Göz).
// Konum tek yerden metne cevrilir ki tablo, mal kabul ve zimmet ekranlari
// ayni bicimde gostersin.

// Urunun konumunu okunur metne cevirir: "A · Raf 3 · Göz 12".
// Hicbir alan dolu degilse null doner (cagiran taraf "Konumsuz" gosterir).
// t verilirse etiketler (Raf/Göz) o dile cevrilir.
export function konumMetni(p, t) {
  const et = t || ((x) => x);
  const parca = [];
  if (p.aisle) parca.push(p.aisle);
  if (p.shelf) parca.push(`${et("Raf")} ${p.shelf}`);
  if (p.bin) parca.push(`${et("Göz")} ${p.bin}`);
  return parca.length ? parca.join(" · ") : null;
}

// Urun listesindeki dolu koridorlari tekil + sirali dondurur (filtre icin).
export function koridorlar(urunler) {
  return [...new Set(urunler.map((p) => p.aisle).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "tr"),
  );
}
