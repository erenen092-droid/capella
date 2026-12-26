# Görev 1: Olağandışı gün tespiti

**Müşterinin isteği:** "Maç ve kaza günleri gibi olağandışı günleri ayırt etsin." Müşteri dosyasında projenin **zorluğu** olarak geçiyor.

## Ne yapılacak?

Seçili kavşakta, seçili ana kadar olanlara bakıp günün durumunu söyle: **normal**, **maç günü** ya da **olası kaza**.

- **Maç** önceden bellidir. `ozel_gun` içinden okuyabilirsin.
- **Kaza** önceden bilinmez. Ölçülen sayı tahminin çok altına düştüğünde fark edilir. Başlangıç fikri: `(gercek - tahmin) / kapasite` değeri art arda iki ölçümde belli bir eşiğin altındaysa "olası kaza" de.

Ekranda durumun yanında nedeni de yazsın. Örnek: "Olası kaza. 18:45'te 961 araç bekleniyordu, 322 araç geçti."

## Elindeki bilgiler

Yalnızca `src/ozellikler/olagandisi-gun/` klasöründe çalış; içine istediğin kadar dosya ekleyebilirsin. Diğer dosyalara dokunma, yoksa arkadaşlarının PR'larıyla çakışabilir. Kontrol merkezi sayfası `index.tsx` içindeki bileşeni saat, gün ya da kavşak her değiştiğinde yeniden çizer.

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

## Dikkat

- **Geleceğe bakma.** Yalnızca `durum.an` ve öncesindeki `gercek` değerlerini kullan. Gün içinde henüz olmamış bir kazayı göstermek hile olur.
- **Kaza etiketini tespitte kullanma.** `ozel_gun` içindeki `"kaza"` cevap anahtarıdır; yalnızca kuralının ne kadar doğru çalıştığını ölçmek için kullan.
- Eşiği ilk iki haftaya (4–17 Mayıs) bakarak seç, son iki haftada (18–31 Mayıs) dene.

## Bitti sayılması için

- [ ] 10 Mayıs'ta "maç günü" yazıyor
- [ ] Acemler'de 7 Mayıs'taki kaza, olduktan sonra fark ediliyor; öncesinde "normal" yazıyor
- [ ] Bölümde kuralın karnesi var: test dönemindeki 6 kazadan kaçını yakaladı, kaç kez yanlış alarm verdi
- [ ] Durum yalnızca renkle değil, yazıyla da belli
- [ ] Açık ve koyu temada okunuyor, `npm test` ve `npm run build` hatasız

## Yapay zekâya verebileceğin başlangıç metni

> Bu depodaki `plan.md` ve `gorevler/1-olagandisi-gun.md` dosyalarını oku. Görev 1'i yap. Yalnızca `src/ozellikler/olagandisi-gun/` klasöründe çalış. Bitince tarifteki "Bitti sayılması için" maddelerini tek tek kontrol et ve bana kuralın nasıl çalıştığını anlat.

Kurulum, deneme ve PR adımları: [README](../README.md#takım-arkadaşları-için)
