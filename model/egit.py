"""Modelleri eğitir, zamana göre test eder ve sitenin okuduğu JSON'ları yazar.

Kural: test verisi HER ZAMAN eğitim verisinden sonradır. Rastgele bölme yoktur.
"""
import json
import os
from pathlib import Path

# Windows'ta scikit-learn'ün zararsız OpenMP uyarısını susturur
os.environ.setdefault("SKLEARN_OMP_WAIT_POLICY", "passive")

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression

KOK = Path(__file__).resolve().parent.parent
VERI = KOK / "veri" / "trafik.csv"
CIKTI = KOK / "src" / "veri"

ADIM = 4            # 4 x 15 dk = 1 saat sonrası
GUN = 96            # bir gündeki ölçüm sayısı
HAFTA = 7 * GUN

DOGRULAMA_BASI = pd.Timestamp("2026-04-20")
TEST_BASI = pd.Timestamp("2026-05-04")

MODEL_ADLARI = {
    "son_deger": "Kural: bir saat sonra da aynı kalır",
    "gecen_hafta": "Kural: geçen haftanın aynısı olur",
    "dogrusal": "Doğrusal regresyon",
    "orman": "Rastgele orman",
    "gradyan": "Gradyan artırma",
}
KURALLAR = ["son_deger", "gecen_hafta"]


def veriyi_oku(yol=VERI):
    return pd.read_csv(yol, parse_dates=["zaman"], dtype={"ozel_gun": str})


def ozellik_cikar(df):
    """Her satır bir tahmindir: `zaman` anında, `hedef_zaman` için.

    Girdilerin hepsi `zaman` anında bilinir. Kaza etiketi bilerek girdi DEĞİLDİR.
    """
    parcalar = []
    for kavsak, g in df.sort_values("zaman").groupby("kavsak", sort=True):
        s = g.arac_sayisi
        p = pd.DataFrame({"zaman": g.zaman, "kavsak": kavsak})
        p["hedef_zaman"] = g.zaman.shift(-ADIM)
        p["hedef"] = s.shift(-ADIM)
        p["hedef_ozel_gun"] = g.ozel_gun.shift(-ADIM)
        for k in range(4):
            p[f"gecikme_{k}"] = s.shift(k)
        p["dun"] = s.shift(GUN - ADIM)
        p["gecen_hafta"] = s.shift(HAFTA - ADIM)
        p["yagmur"] = g.yagmur
        parcalar.append(p)
    o = pd.concat(parcalar).dropna().reset_index(drop=True)
    hz = o.hedef_zaman.dt
    saat = hz.hour + hz.minute / 60
    o["saat"] = saat
    o["saat_sin"] = np.sin(2 * np.pi * saat / 24)
    o["saat_cos"] = np.cos(2 * np.pi * saat / 24)
    o["haftanin_gunu"] = hz.day_of_week
    o["hafta_sonu"] = (hz.day_of_week >= 5).astype(int)
    o["mac_gunu"] = (o.hedef_ozel_gun == "maç").astype(int)  # maç takvimi önceden bellidir
    for kavsak in sorted(o.kavsak.unique()):
        o[f"kavsak_{kavsak}"] = (o.kavsak == kavsak).astype(int)
    return o


def girdi_sutunlari(o):
    return [c for c in o.columns
            if c not in ("zaman", "kavsak", "hedef_zaman", "hedef", "hedef_ozel_gun")]


def zamana_gore_bol(o):
    """Bölme hedef zamanına göredir: eğitimdeki hiçbir cevap sonraki döneme taşmaz.

    Doğrulama ve testte tahmin anı da o dönemin içindedir.
    """
    egitim = o[o.hedef_zaman < DOGRULAMA_BASI]
    dogrulama = o[(o.zaman >= DOGRULAMA_BASI) & (o.hedef_zaman < TEST_BASI)]
    test = o[o.zaman >= TEST_BASI]
    return egitim, dogrulama, test


def modelleri_kur():
    return {
        "dogrusal": LinearRegression(),
        "orman": RandomForestRegressor(n_estimators=60, min_samples_leaf=5, max_features=0.5,
                                       n_jobs=-1, random_state=0),
        "gradyan": HistGradientBoostingRegressor(max_iter=300, learning_rate=0.06, random_state=0),
    }


def tahmin_et(ad, modeller, parca, girdiler):
    if ad == "son_deger":
        return parca.gecikme_0.to_numpy(float)
    if ad == "gecen_hafta":
        return parca.gecen_hafta.to_numpy(float)
    return np.maximum(0, modeller[ad].predict(parca[girdiler]))


def mae(gercek, tahmin):
    return float(np.mean(np.abs(np.asarray(gercek) - np.asarray(tahmin))))


def calistir(df):
    o = ozellik_cikar(df)
    girdiler = girdi_sutunlari(o)
    egitim, dogrulama, test = zamana_gore_bol(o)

    # 1) Yalnızca eğitim verisiyle öğren, doğrulamada karşılaştır
    modeller = modelleri_kur()
    for m in modeller.values():
        m.fit(egitim[girdiler], egitim.hedef)
    dogrulama_hatasi = {ad: mae(dogrulama.hedef, tahmin_et(ad, modeller, dogrulama, girdiler))
                        for ad in MODEL_ADLARI}
    secilen = min(modeller, key=dogrulama_hatasi.get)

    # 2) Testten önceki her şeyle yeniden eğit, testte bir kez ölç
    egitim_son = o[o.hedef_zaman < TEST_BASI]
    modeller = modelleri_kur()
    for m in modeller.values():
        m.fit(egitim_son[girdiler], egitim_son.hedef)
    test_tahmin = {ad: tahmin_et(ad, modeller, test, girdiler) for ad in MODEL_ADLARI}

    turler = {"normal": "0", "maç": "maç", "kaza": "kaza"}
    sonuc = []
    for ad, t in test_tahmin.items():
        satir = {"kod": ad, "ad": MODEL_ADLARI[ad], "kural": ad in KURALLAR,
                 "dogrulama_mae": round(dogrulama_hatasi[ad], 1),
                 "test_mae": round(mae(test.hedef, t), 1)}
        for tur, etiket in turler.items():
            secim = (test.hedef_ozel_gun == etiket).to_numpy()
            satir[f"test_mae_{tur}"] = round(mae(test.hedef[secim], t[secim]), 1) if secim.any() else None
        sonuc.append(satir)

    test = test.assign(tahmin=test_tahmin[secilen])
    return {"secilen": secilen, "sonuc": sonuc, "test": test, "egitim_son": egitim_son,
            "egitim": egitim, "dogrulama": dogrulama}


def json_yaz(df, c, klasor=CIKTI):
    klasor.mkdir(parents=True, exist_ok=True)
    zamanlar = pd.date_range(TEST_BASI, df.zaman.max(), freq="15min")
    # Kapasite yalnızca geçmişten hesaplanır: test öncesinin en yoğun %0,5'lik sınırı
    kapasite = df[df.zaman < TEST_BASI].groupby("kavsak").arac_sayisi.quantile(0.995)

    kavsaklar = {}
    for kavsak, g in df[df.zaman >= TEST_BASI].groupby("kavsak"):
        g = g.set_index("zaman").reindex(zamanlar)
        t = c["test"][c["test"].kavsak == kavsak].set_index("hedef_zaman").tahmin.reindex(zamanlar)
        gunluk_ozel = g.ozel_gun.groupby(g.index.strftime("%Y-%m-%d")).first()
        kavsaklar[kavsak] = {
            "kapasite": int(round(kapasite[kavsak])),
            "gercek": [int(x) for x in g.arac_sayisi],
            "tahmin": [None if pd.isna(x) else int(round(x)) for x in t],
            "yagmur": [int(x) for x in g.yagmur],
            "ozel_gun": {k: v for k, v in gunluk_ozel.items() if v != "0"},
        }
    tahminler = {"baslangic": zamanlar[0].strftime("%Y-%m-%dT%H:%M"),
                 "adim_dakika": 15, "ufuk_adim": ADIM, "uzunluk": len(zamanlar),
                 "kavsaklar": kavsaklar}
    metrikler = {
        "secilen": c["secilen"], "modeller": c["sonuc"],
        "donemler": {
            "egitim": [str(c["egitim"].hedef_zaman.min().date()), str(c["egitim"].hedef_zaman.max().date())],
            "dogrulama": [str(c["dogrulama"].zaman.min().date()), str(c["dogrulama"].hedef_zaman.max().date())],
            "test": [str(c["test"].zaman.min().date()), str(c["test"].hedef_zaman.max().date())],
        },
    }
    for ad, icerik in (("tahminler.json", tahminler), ("metrikler.json", metrikler)):
        (klasor / ad).write_text(json.dumps(icerik, ensure_ascii=False, separators=(",", ":")),
                                 encoding="utf-8", newline="\n")


if __name__ == "__main__":
    df = veriyi_oku()
    c = calistir(df)
    json_yaz(df, c)
    print(f"Seçilen model: {MODEL_ADLARI[c['secilen']]}")
    print(pd.DataFrame(c["sonuc"]).drop(columns=["ad", "kural"]).to_string(index=False))
