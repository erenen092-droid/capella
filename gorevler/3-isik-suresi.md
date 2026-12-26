# Görev 3: Yeşil ışık önerisi

**Müşterinin hikâyesi:** "Işık sürelerini önceden ayarlamak için yoğunluk tahmini isteniyor." Tahmin hazır, onu ışık süresine çeviren adım eksik.

## Ne yapılacak?

Seçili kavşak için bir saat sonraki tahminden önerilen yeşil ışık süresini hesapla ve şu anki yoğunluğun gerektirdiği süreyle karşılaştır. Örnek: "18:00 için 60 saniye yeşil öner. Şu an 51 saniye yeterli."

Basit ve açıklanabilir bir kural yeterli:

```
doluluk = tahmin / kapasite          (0 ile 1 arasında sınırla)
yeşil   = 20 + doluluk × (60 - 20)   (saniye, en yakın 5'e yuvarlayabilirsin)
```

Bütün kavşakların önerisini de küçük bir liste olarak göster.

## Elindeki bilgiler

Yalnızca `src/ozellikler/isik-suresi/` klasöründe çalış; içine istediğin kadar dosya ekleyebilirsin. Diğer dosyalara dokunma, yoksa arkadaşlarının PR'larıyla çakışabilir. Kontrol merkezi sayfası `index.tsx` içindeki bileşeni saat, gün ya da kavşak her değiştiğinde yeniden çizer.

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

- Bu bir **öneridir**. 20 ve 60 saniye sınırları bizim varsayımımızdır, gerçek trafik mühendisliği standardı değildir; bunu ekranda kısaca belirt.
- Süre hiçbir zaman 20'nin altına ya da 60'ın üstüne çıkmamalı. Acemler'de maç günü tahmin kapasiteyi aşıyor, bunu dene (10 Mayıs 17:00).

## Bitti sayılması için

- [ ] Seçili kavşak için şu anki ve bir saat sonraki süre görünüyor
- [ ] Beş kavşağın önerisi listeleniyor
- [ ] 10 Mayıs 17:00'de Acemler için 60 saniye, gece saatlerinde 20 saniyeye yakın çıkıyor
- [ ] Hesabın kuralı ekranda bir cümleyle yazıyor
- [ ] Telefonda sayfa yana kaymıyor
- [ ] Açık ve koyu temada okunuyor, `npm test` ve `npm run build` hatasız

## Yapay zekâya verebileceğin başlangıç metni

> Bu depodaki `plan.md` ve `gorevler/3-isik-suresi.md` dosyalarını oku. Görev 3'ü yap. Yalnızca `src/ozellikler/isik-suresi/` klasöründe çalış. Bitince tarifteki "Bitti sayılması için" maddelerini tek tek kontrol et ve bana hesabı anlat.

Kurulum, deneme ve PR adımları: [README](../README.md#takım-arkadaşları-için)
