# Görev 2: Kavşak haritası

**Müşterinin isteği:** "Tahmini haritada ya da grafikte göstersin." Grafik hazır, harita eksik.

## Ne yapılacak?

Beş kavşağı Bursa haritasında göster. Her işaret, **bir saat sonraki** tahmine göre renklensin ve düzeyi yazsın. İşarete tıklayınca o kavşak seçilsin.

## Elindeki bilgiler

Yalnızca `src/ozellikler/harita/` klasöründe çalış; içine istediğin kadar dosya ekleyebilirsin. Bu görevde harita paketi eklendiği için `package.json` ve `package-lock.json` da değişir; bu normaldir. Diğer dosyalara dokunma, yoksa arkadaşlarının PR'larıyla çakışabilir. Kontrol merkezi sayfası `index.tsx` içindeki bileşeni saat, gün ya da kavşak her değiştiğinde yeniden çizer.

| Bilgi | Anlamı |
|---|---|
| `durum.kavsak` | Seçili kavşağın adı, örneğin `"Acemler"` |
| `durum.an` | Şu anki ölçümün sırası |
| `durum.hedef` | Bir saat sonraki ölçümün sırası (`an + 4`) |
| `durum.kavsakSec(ad)` | Ekranda başka bir kavşağı seçer |
| `veri.kavsaklar[ad].kapasite` | Kavşağın kapasitesi (15 dakikada araç) |
| `veri.kavsaklar[ad].gercek[i]` | `i` anında ölçülen araç sayısı |
| `veri.kavsaklar[ad].tahmin[i]` | `i` anı için bir saat önceden yapılmış tahmin (ilk 4 değer `null`) |
| `veri.kavsaklar[ad].ozel_gun` | Örnek: `{"2026-05-10": "maç"}` |

`veri` ve hazır yardımcılar `@/lib/trafik` içinden gelir: `KAVSAKLAR`, `tahminAl(ad, an)`, `duzey(oran)`, `sayiYaz(n)`, `saatYaz(i)`, `gunYaz(i)`, `gunKodu(i)`, `gunBasi(i)`, `GUNLUK_ADIM`. Renkler için `text-yazi`, `text-soluk`, `text-vurgu`, `bg-zemin`, `border-cizgi` gibi hazır Tailwind sınıflarını kullan; koyu temaya kendiliğinden uyarlar.

## İpuçları

- Harita için [React Leaflet](https://react-leaflet.js.org) ve OpenStreetMap kullanabilirsin; ücretsizdir, anahtar istemez: `npm install leaflet react-leaflet` ve `npm install -D @types/leaflet`.
- Leaflet sunucuda çalışmaz, yalnızca tarayıcıda çalışır. Haritayı ayrı bir dosyaya yaz (örneğin `HaritaIci.tsx`) ve `index.tsx` içinde `next/dynamic` ile `{ ssr: false }` vererek yükle.
- Düzey ve renk: `tahminAl(ad, an).duzey` sana `{ ad, renk }` verir.
- Saat değişince harita baştan kurulmamalı, yalnızca işaretler güncellenmeli. Yoksa harita titrer.
- OpenStreetMap'in kaynak yazısını ("© OpenStreetMap") haritadan kaldırma; kullanım şartıdır.

Koordinatlar (OpenStreetMap'ten):

| Kavşak | Enlem | Boylam |
|---|---|---|
| Acemler | 40.2134 | 29.0204 |
| Heykel | 40.1830 | 29.0660 |
| Beşevler, Kent Meydanı, Gökdere | haritadan bul | haritadan bul |

Eksik üç koordinatı [openstreetmap.org](https://www.openstreetmap.org) üzerinde sağ tıklayıp "Adresi göster" diyerek al. Yapay zekânın verdiği koordinata güvenme, haritada kontrol et.

## Bitti sayılması için

- [ ] Beş kavşak doğru yerde görünüyor
- [ ] Saat değişince renkler değişiyor, harita titremiyor
- [ ] İşarete tıklayınca soldaki tabela ve grafik o kavşağa geçiyor
- [ ] Düzey yalnızca renkle değil, yazıyla da belli
- [ ] Telefonda sayfa yana kaymıyor
- [ ] Açık ve koyu temada okunuyor, `npm test` ve `npm run build` hatasız

## Yapay zekâya verebileceğin başlangıç metni

> Bu depodaki `plan.md` ve `gorevler/2-harita.md` dosyalarını oku. Görev 2'yi yap. Yalnızca `src/ozellikler/harita/` klasöründe çalış. Koordinatları tahmin etme, bilmediğini bana sor. Bitince tarifteki "Bitti sayılması için" maddelerini tek tek kontrol et.

Kurulum, deneme ve PR adımları: [README](../README.md#takım-arkadaşları-için)
