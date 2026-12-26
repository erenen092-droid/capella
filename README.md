# Capella

Kent Trafik Merkezi için, Bursa'daki beş kavşakta **bir saat sonrasının** trafik yoğunluğunu tahmin eden ders projesi (Yapay Zekâya Giriş).

**Canlı site: https://capella-zeta.vercel.app**

- Proje planı: [plan.md](plan.md)
- Veri yapaydır; müşteri dosyasındaki iki örnek satırdan çoğaltılmıştır.
- Test verisi rastgele seçilmez, her zaman eğitim verisinden **sonraki** haftalardır.

## Bilgisayarda çalıştırma

[Node.js](https://nodejs.org) (LTS sürümü) gerekir.

```
npm install
npm run dev
```

Sonra tarayıcıda http://localhost:3000 adresini aç.

Göndermeden önce denetle:

```
npm test
npm run build
```

Veriyi ve modeli yeniden üretmek gerekirse (arayüz için gerekmez):

```
pip install -r requirements.txt
python model/veri_uret.py
python model/egit.py
python -m unittest discover testler
```

## Takım arkadaşları için

Dört özellik bilerek boş bırakıldı. Herkes birini alır:

| Görev | Tarif | Çalışılacak klasör |
|---|---|---|
| 1. Olağandışı gün tespiti | [tarif](gorevler/1-olagandisi-gun.md) | `src/ozellikler/olagandisi-gun/` |
| 2. Kavşak haritası | [tarif](gorevler/2-harita.md) | `src/ozellikler/harita/` |
| 3. Yeşil ışık önerisi | [tarif](gorevler/3-isik-suresi.md) | `src/ozellikler/isik-suresi/` |
| 4. Yağmur etkisi | [tarif](gorevler/4-yagmur-etkisi.md) | `src/ozellikler/yagmur-etkisi/` |

1. Bu sayfada **Fork** düğmesine bas ve kendi kopyanı bilgisayarına indir (`git clone ...`).
2. Yeni dal aç: `git switch -c gorev-1`
3. Klasörü yapay zekâ aracında aç. Tarifin sonundaki başlangıç metnini yapıştır.
4. Uygulamayı yukarıdaki komutlarla aç, "Bitti sayılması için" listesini kendin dene.
5. Kaydet ve gönder: `git add .`, `git commit -m "Görev 1: olağandışı gün tespiti"`, `git push -u origin gorev-1`
6. GitHub'da **Compare & pull request** düğmesine bas, formu doldur.

PR `main`'e birleşince Vercel siteyi kendiliğinden günceller.

## Klasörler

```
model/            veri üretimi ve model eğitimi (Python)
veri/             15 dakikalık sayımlar (CSV)
testler/          veri, zaman sızıntısı ve sonuç testleri (Python)
src/app/          sayfalar (Next.js)
src/bilesenler/   ekran parçaları
src/lib/          ortak hesaplar
src/ozellikler/   takım arkadaşlarının klasörleri
src/veri/         modelin ürettiği tahminler (elle değiştirilmez)
gorevler/         görev tarifleri
```
