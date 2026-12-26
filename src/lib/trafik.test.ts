import { describe, expect, it } from "vitest";
import {
  ACILIS_ANI, GUN_SAYISI, GUNLUK_ADIM, KAVSAKLAR, SON_ADIM, adres, adrestenAd, duzey, gunKodu, gunOzeti,
  gunYaz, saatYaz, saatlikOrtalama, sonrakiAn, tahminAl, veri,
} from "./trafik";

describe("zaman", () => {
  it("ölçüm sırasını doğru gün ve saate çevirir", () => {
    expect(gunYaz(0)).toBe("4 Mayıs Pazartesi");
    expect([gunYaz(ACILIS_ANI), saatYaz(ACILIS_ANI)]).toEqual(["10 Mayıs Pazar", "17:00"]);
    expect(gunKodu(veri.uzunluk - 1)).toBe("2026-05-31");
    expect(GUN_SAYISI).toBe(28);
  });

  it("oynatırken gün sonunda ertesi güne geçer, dönem sonunda durur", () => {
    expect(saatYaz(SON_ADIM)).toBe("22:45");
    expect(sonrakiAn(10)).toBe(11);
    expect(sonrakiAn(SON_ADIM)).toBe(GUNLUK_ADIM);
    expect(sonrakiAn((GUN_SAYISI - 1) * GUNLUK_ADIM + SON_ADIM)).toBeNull();
  });
});

describe("tahmin", () => {
  it("seçilebilen her an için bir saat sonrasının tahmini vardır", () => {
    for (const ad of KAVSAKLAR) {
      for (let an: number | null = 0; an !== null; an = sonrakiAn(an)) {
        expect(veri.kavsaklar[ad].tahmin[an + veri.ufuk_adim]).toBeTypeOf("number");
      }
    }
  });

  it("maç günü Acemler çok yoğun görünür", () => {
    expect(tahminAl("Acemler", ACILIS_ANI).duzey.kod).toBe("cok");
  });

  it("düzey sınırları plandaki gibidir", () => {
    expect([0.49, 0.5, 0.79, 0.8].map((o) => duzey(o).kod)).toEqual(["az", "orta", "orta", "cok"]);
  });
});

describe("kavşak ayrıntısı", () => {
  it("adresler benzersizdir ve geri çevrilir", () => {
    expect(KAVSAKLAR.map(adres)).toEqual(["acemler", "besevler", "gokdere", "heykel", "kent-meydani"]);
    for (const ad of KAVSAKLAR) expect(adrestenAd(adres(ad))).toBe(ad);
    expect(adrestenAd("yok")).toBeUndefined();
  });

  it("hafta içi zirvesi sabah 8 ya da akşam 17-18'dedir", () => {
    const o = saatlikOrtalama("Heykel", false);
    expect([8, 17, 18]).toContain(o.indexOf(Math.max(...o)));
  });

  it("gün özeti ilk günde de hesaplanır", () => {
    expect(gunOzeti("Acemler", 0).hata).toBeGreaterThan(0);
  });
});
