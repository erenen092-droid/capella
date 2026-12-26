// Tahmin verisi ve bütün ekranların birlikte kullandığı hesaplar.
import metrikJson from "@/veri/metrikler.json";
import tahminJson from "@/veri/tahminler.json";

export type OzelGun = "maç" | "kaza";

export type Kavsak = {
  /** 15 dakikada geçebilecek araç sayısı */
  kapasite: number;
  /** i anında ölçülen araç sayısı */
  gercek: number[];
  /** i anı için BİR SAAT ÖNCEDEN yapılmış tahmin (ilk 4 değer null) */
  tahmin: (number | null)[];
  yagmur: number[];
  /** Örnek: { "2026-05-10": "maç" } */
  ozel_gun: Record<string, OzelGun>;
};

export type Veri = {
  baslangic: string;
  adim_dakika: number;
  ufuk_adim: number;
  uzunluk: number;
  kavsaklar: Record<string, Kavsak>;
};

export type ModelSonucu = {
  kod: string;
  ad: string;
  kural: boolean;
  dogrulama_mae: number;
  test_mae: number;
  test_mae_normal: number;
  test_mae_maç: number;
  test_mae_kaza: number;
};

export type Metrikler = {
  secilen: string;
  modeller: ModelSonucu[];
  donemler: Record<"egitim" | "dogrulama" | "test", string[]>;
};

/** Takım özelliklerine verilen bilgiler */
export type Durum = {
  /** Seçili kavşağın adı, örneğin "Acemler" */
  kavsak: string;
  /** Şu anki ölçümün sırası */
  an: number;
  /** Bir saat sonraki ölçümün sırası (an + 4) */
  hedef: number;
  /** Ekranda başka bir kavşağı seçer */
  kavsakSec: (ad: string) => void;
};

export const veri = tahminJson as unknown as Veri;
export const metrikler = metrikJson as unknown as Metrikler;

export const KAVSAKLAR = Object.keys(veri.kavsaklar);
export const GUNLUK_ADIM = 96; // bir günde 96 adet 15 dakika var
export const GUN_SAYISI = veri.uzunluk / GUNLUK_ADIM;
/** Kaydırıcının sonu: 22:45. Böylece tahmin edilen saat aynı günde kalır. */
export const SON_ADIM = GUNLUK_ADIM - 1 - veri.ufuk_adim;
/** Açılış anı: 10 Mayıs 17:00, bir maç günü */
export const ACILIS_ANI = 6 * GUNLUK_ADIM + 68;

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

// Saat dilimi ve yaz saati karışmasın diye bütün hesap UTC ile yapılır.
const tarih = (i: number) => new Date(Date.parse(`${veri.baslangic}Z`) + i * veri.adim_dakika * 60_000);

/** 1240 -> "1.240" */
export const sayiYaz = (n: number) => Math.round(n).toLocaleString("tr-TR");
/** Ölçüm sırası -> "18:15" */
export const saatYaz = (i: number) => tarih(i).toISOString().slice(11, 16);
/** Ölçüm sırası -> "2026-05-10" (ozel_gun sözlüğünün anahtarı) */
export const gunKodu = (i: number) => tarih(i).toISOString().slice(0, 10);
/** Ölçüm sırası -> "10 Mayıs Pazar" */
export const gunYaz = (i: number) => {
  const t = tarih(i);
  return `${t.getUTCDate()} ${AYLAR[t.getUTCMonth()]} ${GUNLER[t.getUTCDay()]}`;
};
/** "2026-05-04" -> "4 Mayıs" */
export const tarihYaz = (kod: string) => {
  const [, ay, gun] = kod.split("-").map(Number);
  return `${gun} ${AYLAR[ay - 1]}`;
};
const haftaSonuMu = (i: number) => [0, 6].includes(tarih(i).getUTCDay());

/** Ölçümün ait olduğu günün ilk ölçümü (00:00) */
export const gunBasi = (i: number) => Math.floor(i / GUNLUK_ADIM) * GUNLUK_ADIM;

export type Duzey = { kod: "az" | "orta" | "cok"; ad: string; renk: string };

/** Yoğunluk düzeyi. oran = araç sayısı / kavşağın kapasitesi */
export function duzey(oran: number): Duzey {
  if (oran >= 0.8) return { kod: "cok", ad: "Çok yoğun", renk: "#e5342b" };
  if (oran >= 0.5) return { kod: "orta", ad: "Yoğun", renk: "#f2b705" };
  return { kod: "az", ad: "Akıcı", renk: "#2fb457" };
}

/** Bir kavşağın, verilen andan bir saat sonrası için tahmini */
export function tahminAl(ad: string, an: number) {
  const k = veri.kavsaklar[ad];
  const simdi = k.gercek[an];
  const sonra = k.tahmin[an + veri.ufuk_adim] ?? simdi;
  return { simdi, sonra, gerceklesen: k.gercek[an + veri.ufuk_adim], duzey: duzey(sonra / k.kapasite) };
}

/** Zaman oynatılırken sıradaki an; dönemin sonunda null */
export function sonrakiAn(an: number): number | null {
  const sonraki = an % GUNLUK_ADIM >= SON_ADIM ? gunBasi(an) + GUNLUK_ADIM : an + 1;
  return sonraki < veri.uzunluk ? sonraki : null;
}

/** Kavşağın bir günü: ortalama hata ve en yoğun an */
export function gunOzeti(ad: string, gun: number) {
  const k = veri.kavsaklar[ad];
  let hata = 0, adet = 0, enYogun = gun * GUNLUK_ADIM;
  for (let i = gun * GUNLUK_ADIM; i < (gun + 1) * GUNLUK_ADIM; i++) {
    const t = k.tahmin[i];
    if (t !== null) { hata += Math.abs(k.gercek[i] - t); adet++; }
    if (k.gercek[i] > k.gercek[enYogun]) enYogun = i;
  }
  return { hata: hata / adet, enYogun, enYogunSayi: k.gercek[enYogun] };
}

/** Test döneminde saat başına ortalama araç (15 dakikada), 24 değer */
export function saatlikOrtalama(ad: string, haftaSonu: boolean) {
  const toplam = Array(24).fill(0), adet = Array(24).fill(0);
  veri.kavsaklar[ad].gercek.forEach((v, i) => {
    if (haftaSonuMu(i) !== haftaSonu) return;
    const saat = Math.floor((i % GUNLUK_ADIM) / 4);
    toplam[saat] += v;
    adet[saat]++;
  });
  return toplam.map((t, s) => t / adet[s]);
}

/** "Kent Meydanı" -> "kent-meydani" */
export const adres = (ad: string) =>
  ad.toLocaleLowerCase("tr").replace(/[çğıöşü]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" })[h]!)
    .replace(/\s+/g, "-");
/** "kent-meydani" -> "Kent Meydanı" */
export const adrestenAd = (a: string) => KAVSAKLAR.find((ad) => adres(ad) === a);
