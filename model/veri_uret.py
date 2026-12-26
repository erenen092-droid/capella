"""Örnek trafik verisini üretir: veri/trafik.csv

Veri YAPAYDIR. Müşterinin verdiği iki satır aynen korunur, gerisi
gerçekçi olacak şekilde çoğaltılır (zirve saatler, hafta sonu, yağmur, maç, kaza).
"""
from pathlib import Path

import numpy as np
import pandas as pd

KOK = Path(__file__).resolve().parent.parent
CIKTI = KOK / "veri" / "trafik.csv"

BASLANGIC = "2026-02-02 00:00"
BITIS = "2026-05-31 23:45"

# taban: zirvedeki araç sayısı (15 dk) · mac: maçın kavşağa etkisi (0-1)
KAVSAKLAR = {
    "Acemler": {"taban": 1300, "mac": 1.00},
    "Beşevler": {"taban": 980, "mac": 0.45},
    "Kent Meydanı": {"taban": 1100, "mac": 0.35},
    "Heykel": {"taban": 760, "mac": 0.20},
    "Gökdere": {"taban": 890, "mac": 0.25},
}

# Maç günü -> başlama saati
MACLAR = {
    "2026-02-08": 19.0, "2026-02-21": 19.0, "2026-03-07": 16.0, "2026-03-15": 19.0,
    "2026-03-27": 20.0, "2026-04-05": 19.0, "2026-04-19": 19.0, "2026-04-29": 20.0,
    "2026-05-10": 19.0, "2026-05-23": 20.0,
}

MUSTERI_SATIRLARI = [
    ("2026-04-14 08:15", "Acemler", 1240, 0, "0"),
    ("2026-04-19 18:00", "Acemler", 1980, 0, "maç"),
]

GUNLUK_KAZA_OLASILIGI = 0.05


def tepe(saat, merkez, genislik):
    return np.exp(-0.5 * ((saat - merkez) / genislik) ** 2)


def gunluk_desen(saat, hafta_sonu):
    """Günün saatine göre 0-1 arası yoğunluk."""
    gunduz = 0.42 * tepe(saat, 13.5, 4.2)
    is_gunu = 0.05 + gunduz + 0.62 * tepe(saat, 8.3, 0.9) + 0.60 * tepe(saat, 18.0, 1.3)
    tatil = 0.05 + 0.60 * tepe(saat, 15.5, 3.8) + 0.12 * tepe(saat, 21.0, 1.8)
    return np.where(hafta_sonu, tatil, is_gunu)


def yagmur_uret(n, rng):
    """Saatlerce süren yağmur dönemleri."""
    yagmur = np.zeros(n, dtype=int)
    i = 0
    while i < n:
        i += int(rng.exponential(220)) + 1
        sure = int(rng.exponential(18)) + 3
        yagmur[i:i + sure] = 1
        i += sure
    return yagmur


def otokorelasyonlu_gurultu(n, rng, hafiza=0.93, siddet=0.028):
    """Trafik bir anda sıçramaz; gürültü bir önceki ölçüme bağlıdır."""
    g = np.zeros(n)
    soklar = rng.normal(0, siddet, n)
    for i in range(1, n):
        g[i] = hafiza * g[i - 1] + soklar[i]
    return g


def uret(tohum=16):
    rng = np.random.default_rng(tohum)
    zaman = pd.date_range(BASLANGIC, BITIS, freq="15min")
    n = len(zaman)
    saat = (zaman.hour + zaman.minute / 60).to_numpy()
    gun = zaman.strftime("%Y-%m-%d").to_numpy()
    hafta_sonu = zaman.day_of_week.to_numpy() >= 5
    yagmur = yagmur_uret(n, rng)
    sehir_gurultusu = otokorelasyonlu_gurultu(n, rng, siddet=0.018)

    parcalar = []
    for ad, bilgi in KAVSAKLAR.items():
        carpan = 1 + sehir_gurultusu + otokorelasyonlu_gurultu(n, rng)
        carpan = carpan * (1 + 0.09 * yagmur)
        sayi = bilgi["taban"] * gunluk_desen(saat, hafta_sonu) * carpan
        ozel = np.full(n, "0", dtype=object)

        for tarih, baslama in MACLAR.items():
            g = gun == tarih
            ozel[g] = "maç"
            # Maçtan önce geliş, maçtan sonra dağılma
            dalga = tepe(saat, baslama - 1.0, 0.75) + 0.85 * tepe(saat, baslama + 2.2, 0.5)
            sayi = sayi + g * dalga * bilgi["mac"] * bilgi["taban"] * rng.uniform(0.85, 1.05)

        for tarih in np.unique(gun):
            if tarih in MACLAR or rng.random() > GUNLUK_KAZA_OLASILIGI:
                continue
            g = gun == tarih
            ozel[g] = "kaza"
            an = rng.uniform(7.5, 19.0)
            sure = rng.uniform(1.0, 2.5)
            # Kaza sırasında geçen araç azalır, yol açılınca biriken araçlar boşalır
            kapali = g & (saat >= an) & (saat < an + sure)
            bosalma = g & (saat >= an + sure) & (saat < an + sure + 1.0)
            sayi = np.where(kapali, sayi * rng.uniform(0.25, 0.5), sayi)
            sayi = np.where(bosalma, sayi * 1.3, sayi)

        sayi = sayi + rng.normal(0, 0.012 * bilgi["taban"], n)
        parcalar.append(pd.DataFrame({
            "zaman": zaman.strftime("%Y-%m-%d %H:%M"),
            "kavsak": ad,
            "arac_sayisi": np.maximum(5, sayi).round().astype(int),
            "yagmur": yagmur,
            "ozel_gun": ozel,
        }))

    df = pd.concat(parcalar, ignore_index=True)
    # Müşterinin iki satırındaki günler: kuru ve doğru etiketli olmalı
    for zaman_, kavsak, sayi_, yagmur_, ozel_ in MUSTERI_SATIRLARI:
        satir = (df.zaman == zaman_) & (df.kavsak == kavsak)
        df.loc[df.zaman == zaman_, "yagmur"] = yagmur_
        df.loc[df.zaman.str.startswith(zaman_[:10]) & (df.kavsak == kavsak), "ozel_gun"] = ozel_
        df.loc[satir, "arac_sayisi"] = sayi_
    return df.sort_values(["zaman", "kavsak"], kind="stable").reset_index(drop=True)


if __name__ == "__main__":
    df = uret()
    CIKTI.parent.mkdir(exist_ok=True)
    df.to_csv(CIKTI, index=False, encoding="utf-8", lineterminator="\n")
    print(f"{len(df)} satır yazıldı: {CIKTI}")
