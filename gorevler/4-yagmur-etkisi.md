# Görev 4: Yağmur etkisi

**Neden?** Müşterinin örnek verisinde `yagmur` sütunu var ama ekranda hiç görünmüyor. Trafik merkezi, yağmur başlayınca trafiğin ne kadar artacağını bilmek ister.

## Ne yapılacak?

Seçili kavşak için iki şeyi göster:

1. **Şu an yağmur var mı?** Örnek: "17:00'de yağmur yok."
2. **Yağmur trafiği ne kadar artırıyor?** Örnek: "Acemler'de yağmurlu saatlerde trafik %8 daha yoğun."

Beş kavşağın yağmur etkisini de küçük bir liste ya da çubuk grafik olarak göster.

## Nasıl hesaplanır?

Bütün yağmurlu ölçümlerin ortalamasını bütün kuru ölçümlerin ortalamasıyla karşılaştırmak **yanlış** olur: yağmur gece yağdıysa trafik zaten azdır. Benzeri benzeriyle karşılaştır:

1. Maç ve kaza günlerini (`ozel_gun`) çıkar. O günlerde trafiği yağmur değil, maç ya da kaza değiştirir.
2. Kalan ölçümleri gün türüne (hafta içi / hafta sonu) ve saate (0–23) göre grupla.
3. Her gruptaki kuru ölçümlerin ortalamasını bul.
4. Yağmurlu ölçümlerin toplamını, aynı gruplardaki kuru ortalamaların toplamına böl. Sonuç 1,08 ise etki %8'dir.

Doğru hesap yaklaşık şu sonuçları verir:

| Acemler | Beşevler | Gökdere | Heykel | Kent Meydanı |
|---|---|---|---|---|
| %8 | %9 | %12 | %7 | %13 |

Maç ve kaza günlerini çıkarmazsan Acemler yaklaşık %3 çıkar. Nedenini anlatabiliyor olman beklenir.

## Elindeki bilgiler

Yalnızca `src/ozellikler/yagmur-etkisi/` klasöründe çalış; içine istediğin kadar dosya ekleyebilirsin. Diğer dosyalara dokunma, yoksa arkadaşlarının PR'larıyla çakışabilir. Kontrol merkezi sayfası `index.tsx` içindeki bileşeni saat, gün ya da kavşak her değiştiğinde yeniden çizer.

| Bilgi | Anlamı |
|---|---|
| `durum.kavsak` | Seçili kavşağın adı, örneğin `"Acemler"` |
| `durum.an` | Şu anki ölçümün sırası |
| `durum.hedef` | Bir saat sonraki ölçümün sırası (`an + 4`) |
| `durum.kavsakSec(ad)` | Ekranda başka bir kavşağı seçer |
| `veri.kavsaklar[ad].kapasite` | Kavşağın kapasitesi (15 dakikada araç) |
| `veri.kavsaklar[ad].gercek[i]` | `i` anında ölçülen araç sayısı |
| `veri.kavsaklar[ad].tahmin[i]` | `i` anı için bir saat önceden yapılmış tahmin (ilk 4 değer `null`) |
| `veri.kavsaklar[ad].yagmur[i]` | `i` anında yağmur varsa `1`, yoksa `0` |
| `veri.kavsaklar[ad].ozel_gun` | Örnek: `{"2026-05-10": "maç"}` |

`veri` ve hazır yardımcılar `@/lib/trafik` içinden gelir: `KAVSAKLAR`, `tahminAl(ad, an)`, `duzey(oran)`, `sayiYaz(n)`, `saatYaz(i)`, `gunYaz(i)`, `gunKodu(i)`, `gunBasi(i)`, `GUNLUK_ADIM`. Renkler için `text-yazi`, `text-soluk`, `text-vurgu`, `bg-zemin`, `border-cizgi` gibi hazır Tailwind sınıflarını kullan; koyu temaya kendiliğinden uyarlar.

## Dikkat

- Etki geçmiş verinin özetidir. Ekranda "4 – 31 Mayıs verisine göre" diye belirt.
- Hesap saat değiştikçe değişmez. Her çizimde yeniden yapma, dosyanın başında bir kez hesapla.

## Bitti sayılması için

- [ ] 10 Mayıs 17:00'de "yağmur yok", 17 Mayıs 14:00'te "yağmur var" yazıyor
- [ ] Beş kavşağın sonucu yukarıdaki tabloyla uyuşuyor
- [ ] Hesabın nasıl yapıldığı ekranda bir cümleyle yazıyor
- [ ] Bilgi yalnızca renkle değil, yazıyla da belli
- [ ] Telefonda sayfa yana kaymıyor
- [ ] Açık ve koyu temada okunuyor, `npm test` ve `npm run build` hatasız

## Yapay zekâya verebileceğin başlangıç metni

> Bu depodaki `plan.md` ve `gorevler/4-yagmur-etkisi.md` dosyalarını oku. Görev 4'ü yap. Yalnızca `src/ozellikler/yagmur-etkisi/` klasöründe çalış. Bitince tarifteki "Bitti sayılması için" maddelerini tek tek kontrol et ve bana hesabı anlat.

Kurulum, deneme ve PR adımları: [README](../README.md#takım-arkadaşları-için)
