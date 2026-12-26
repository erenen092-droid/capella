# Capella: Proje Planı

Yapay Zekâya Giriş dersi takım projesi · Müşteri dosyası: Kent Trafik Merkezi
Müşteri: Belediye trafik birimi (trafik mühendisi Gizem Hanım). Firma ve kişiler hayalidir.

## 1. Ne isteniyor?

Kavşaklardaki sayaçlar 15 dakikada bir araç sayısı üretiyor. Trafik kontrol merkezi, ışık sürelerini **önceden** ayarlayabilmek için bir saat sonraki yoğunluğu bilmek istiyor.

| Müşteri dosyasındaki madde | Projedeki karşılığı | Kim yapıyor? |
|---|---|---|
| "Bir saat sonrasının kavşak yoğunluğunu tahmin etsin." (**olmazsa olmaz**) | Tahmin modeli ve kontrol merkezi | Temel sürüm |
| "Tahmini haritada ya da grafikte göstersin." | Grafik | Temel sürüm |
| | Harita | **Görev 2** |
| "Maç ve kaza günleri gibi olağandışı günleri ayırt etsin." (**zorluk**) | Olağandışı gün tespiti | **Görev 1** |
| Hikâye: "Işık sürelerini önceden ayarlamak için" | Yeşil ışık süresi önerisi | **Görev 3** |
| Örnek verideki `yagmur` sütunu | Yağmur etkisi | **Görev 4** |
| Hocanın notu: "Test verisi hep gelecekten olmalı; rastgele bölmek hile olur." | Zamana göre bölme ve bunu denetleyen testler | Temel sürüm |

## 2. Nasıl çalışıyor?

```
model/veri_uret.py → veri/trafik.csv → model/egit.py → src/veri/*.json → Next.js → Vercel
   örnek veri         15 dk'lık sayım    eğit + test et    tahminler       arayüz    yayın
```

Modeli Python eğitir ve tahminleri JSON olarak yazar. Next.js bu dosyaları okur. Uygulama, modelin eğitimde **hiç görmediği** test dönemini "canlıymış gibi" oynatır: kullanıcı bir an seçer, ekran o andan bir saat sonrasının tahminini gösterir.

**Teknolojiler:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Recharts · Python, pandas, scikit-learn
**Bilerek olmayanlar:** veritabanı, üyelik, canlı sayaç bağlantısı. Müşteri istemiyor.

## 3. Sayfalar

| Sayfa | İçerik |
|---|---|
| Kontrol merkezi `/` | Bütün kavşakların bir saat sonraki tahmini, gün ve saat seçimi, zamanı oynatma, günün grafiği, takım özellikleri |
| Kavşak ayrıntısı `/kavsak/acemler` | Günlük grafik, tahmin ile gerçeğin karşılaştırması, en yoğun saatler |
| Model `/model` | Yöntemlerin karşılaştırması, gün türüne göre hata, verinin zamana göre bölünmesi |

**Görünüm:** Yol tabelası ve trafik lambası. Açık ve koyu tema, telefon desteği.

**Yoğunluk düzeyi** = tahmin ÷ kavşağın kapasitesi. %50 altı *akıcı*, %50–80 *yoğun*, %80 ve üstü *çok yoğun*. Düzey her yerde renkle birlikte yazıyla da belirtilir.

## 4. Veri

Müşteri yalnızca iki örnek satır verdi ve çoğaltılmasına izin verdi. Bu yüzden veri **yapaydır**; uygulamada da böyle belirtilir.

- Sütunlar müşterinin biçimiyle aynıdır: `zaman, kavsak, arac_sayisi, yagmur, ozel_gun`
- 5 kavşak: Acemler, Beşevler, Kent Meydanı, Heykel, Gökdere
- 2 Şubat – 31 Mayıs 2026, 15 dakikada bir
- Sabah ve akşam zirveleri, hafta sonu farkı, yağmur etkisi, maç günleri (en çok Acemler'i etkiler) ve rastgele kazalar içerir
- Müşterinin verdiği iki satır veride aynen bulunur
- `ozel_gun`: `0`, `maç` (o gün bütün kavşaklar) ya da `kaza` (o gün yalnızca o kavşak)

**Sınır:** Yapay veride çıkan başarı, gerçek trafikte aynı başarının alınacağını göstermez.

## 5. Model

**Hedef:** `t` anında, `t + 60 dakika` için araç sayısı.

**Girdiler** (hepsi `t` anında bilinir): son dört ölçüm, hedef saatin dünkü ve geçen haftaki değeri, hedef saat ve gün, şu anki yağmur, hedef günün maç günü olup olmadığı (maç takvimi önceden bellidir), kavşak.

**Kaza bilgisi modele girdi olarak verilmez.** Kaza önceden bilinemez; etiketi modele vermek geleceği sızdırmak olur.

| Bölüm | Dönem | Ne için? |
|---|---|---|
| Eğitim | başlangıç – 19 Nisan | Modeller öğrenir |
| Doğrulama | 20 Nisan – 3 Mayıs | En iyi model seçilir |
| Test | 4 – 31 Mayıs | Son puan için |

**Karşılaştırılanlar:** iki basit kural ("bir saat sonra da aynı kalır", "geçen haftanın aynısı olur"), doğrusal regresyon, rastgele orman ve gradyan artırma. Model basit kuralları geçemiyorsa işe yaramıyor demektir.

**Ölçü:** Ortalama mutlak hata (araç). Normal, maç ve kaza günleri ayrı ayrı raporlanır; zayıf nokta gizlenmez.

## 6. Takım arkadaşlarına bırakılan 4 özellik

Dördü birbirinden bağımsızdır. Herkes kendi klasöründe çalıştığı için PR'lar çakışmaz ve istenen sırayla birleştirilebilir.

| Görev | Klasör | Tarif |
|---|---|---|
| 1. Olağandışı gün tespiti | `src/ozellikler/olagandisi-gun/` | [gorevler/1-olagandisi-gun.md](gorevler/1-olagandisi-gun.md) |
| 2. Kavşak haritası | `src/ozellikler/harita/` | [gorevler/2-harita.md](gorevler/2-harita.md) |
| 3. Yeşil ışık önerisi | `src/ozellikler/isik-suresi/` | [gorevler/3-isik-suresi.md](gorevler/3-isik-suresi.md) |
| 4. Yağmur etkisi | `src/ozellikler/yagmur-etkisi/` | [gorevler/4-yagmur-etkisi.md](gorevler/4-yagmur-etkisi.md) |

## 7. Yayın

- GitHub deposu: `capella`, ana dal `main`
- Vercel depoya bağlanır; `main`'e birleşen her PR siteyi kendiliğinden günceller
- Her PR'da GitHub Actions testleri, tip denetimini ve derlemeyi çalıştırır

## 8. Bitti sayılması için

- [x] Model, test döneminde iki basit kuraldan da iyi
- [x] Testler, eğitim verisinin test döneminden önce bittiğini doğruluyor
- [x] Üç sayfa masaüstünde ve telefonda çalışıyor
- [x] Site Vercel'de yayında: https://capella-zeta.vercel.app
- [ ] Dört görev PR'ı birleşti (takım arkadaşları)
