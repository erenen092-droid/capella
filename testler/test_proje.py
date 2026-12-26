"""Çalıştırmak için: python -m unittest discover testler"""
import json
import sys
import unittest
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KOK / "model"))

import egit  # noqa: E402
import veri_uret  # noqa: E402


class VeriTestleri(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.df = egit.veriyi_oku()

    def test_sutunlar_musterinin_bicimiyle_ayni(self):
        self.assertEqual(list(self.df.columns),
                         ["zaman", "kavsak", "arac_sayisi", "yagmur", "ozel_gun"])

    def test_musterinin_satirlari_aynen_var(self):
        for zaman, kavsak, sayi, yagmur, ozel in veri_uret.MUSTERI_SATIRLARI:
            s = self.df[(self.df.zaman == zaman) & (self.df.kavsak == kavsak)]
            self.assertEqual(s[["arac_sayisi", "yagmur", "ozel_gun"]].values.tolist(),
                             [[sayi, yagmur, ozel]])

    def test_eksik_ya_da_cift_olcum_yok(self):
        self.assertFalse(self.df.duplicated(["zaman", "kavsak"]).any())
        for _, g in self.df.groupby("kavsak"):
            self.assertEqual(set(g.zaman.diff().dropna().dt.total_seconds()), {900.0})

    def test_csv_betikle_ayni(self):
        yeni = veri_uret.uret()
        # 1 araçlık pay: işletim sistemleri arasında yuvarlama farkı olabilir
        self.assertLessEqual((yeni.arac_sayisi - self.df.arac_sayisi).abs().max(), 1)


class ZamanTestleri(unittest.TestCase):
    """Hocanın notu: test verisi hep gelecekten olmalı."""

    @classmethod
    def setUpClass(cls):
        cls.df = egit.veriyi_oku()
        cls.o = egit.ozellik_cikar(cls.df)
        cls.egitim, cls.dogrulama, cls.test = egit.zamana_gore_bol(cls.o)

    def test_donemler_sirali_ve_kesismiyor(self):
        self.assertLess(self.egitim.hedef_zaman.max(), self.dogrulama.zaman.min())
        self.assertLess(self.dogrulama.hedef_zaman.max(), self.test.zaman.min())

    def test_hedef_tam_bir_saat_sonrasi(self):
        self.assertEqual(set((self.o.hedef_zaman - self.o.zaman).dt.total_seconds()), {3600.0})

    def test_gelecek_degisince_girdiler_degismiyor(self):
        """Sızıntı denetimi: t anından sonrasını bozmak, t'deki girdileri etkilememeli."""
        import pandas as pd
        t = pd.Timestamp("2026-05-12 17:00")
        bozuk = self.df.copy()
        sonrasi = bozuk.zaman > t
        bozuk.loc[sonrasi, "arac_sayisi"] = 99999
        bozuk.loc[sonrasi, "yagmur"] = 1 - bozuk.loc[sonrasi, "yagmur"]
        girdiler = egit.girdi_sutunlari(self.o)
        yeni = egit.ozellik_cikar(bozuk)
        self.assertEqual(self.o.loc[self.o.zaman == t, girdiler].values.tolist(),
                         yeni.loc[yeni.zaman == t, girdiler].values.tolist())

    def test_kaza_bilgisi_girdi_degil(self):
        bozuk = self.df.copy()
        bozuk.loc[bozuk.ozel_gun == "kaza", "ozel_gun"] = "0"
        girdiler = egit.girdi_sutunlari(self.o)
        self.assertTrue(egit.ozellik_cikar(bozuk)[girdiler].equals(self.o[girdiler]))


class CiktiTestleri(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.t = json.loads((egit.CIKTI / "tahminler.json").read_text(encoding="utf-8"))
        cls.m = json.loads((egit.CIKTI / "metrikler.json").read_text(encoding="utf-8"))

    def test_model_iki_basit_kuraldan_da_iyi(self):
        secilen = next(m for m in self.m["modeller"] if m["kod"] == self.m["secilen"])
        for kural in (m for m in self.m["modeller"] if m["kural"]):
            self.assertLess(secilen["test_mae"], kural["test_mae"])

    def test_secim_dogrulamaya_gore(self):
        adaylar = [m for m in self.m["modeller"] if not m["kural"]]
        self.assertEqual(self.m["secilen"], min(adaylar, key=lambda m: m["dogrulama_mae"])["kod"])

    def test_site_verisi_csv_ile_ayni(self):
        df = egit.veriyi_oku()
        df = df[df.zaman >= egit.TEST_BASI]
        for kavsak, g in df.groupby("kavsak"):
            k = self.t["kavsaklar"][kavsak]
            self.assertEqual(k["gercek"], g.arac_sayisi.tolist())
            self.assertEqual(len(k["tahmin"]), self.t["uzunluk"])
            self.assertEqual(k["tahmin"].count(None), egit.ADIM)


if __name__ == "__main__":
    unittest.main()
