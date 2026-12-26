import type { Metadata } from "next";
import HataCubuklari from "@/bilesenler/HataCubuklari";
import { metrikler, sayiYaz, tarihYaz } from "@/lib/trafik";

export const metadata: Metadata = { title: "Model" };

const DONEMLER = [
  { kod: "egitim", ad: "Öğrenme", not: "Modeller bu haftalardan öğrendi.", renk: "bg-soluk" },
  { kod: "dogrulama", ad: "Model seçimi", not: "En az yanılan model burada seçildi.", renk: "bg-yazi" },
  { kod: "test", ad: "Test", not: "Bu sitedeki bütün tahminler ve hatalar bu dönemden.", renk: "bg-vurgu" },
] as const;

const gunSayisi = ([a, b]: string[]) => (Date.parse(b) - Date.parse(a)) / 86_400_000 + 1;

export default function ModelSayfasi() {
  const { modeller, donemler, secilen: kod } = metrikler;
  const secilen = modeller.find((m) => m.kod === kod)!;
  const kural = modeller.filter((m) => m.kural).sort((a, b) => a.test_mae - b.test_mae)[0];
  const tavan = Math.max(...modeller.map((m) => m.test_mae));
  const kat = (secilen.test_mae_kaza / secilen.test_mae_normal).toLocaleString("tr-TR", { maximumFractionDigits: 1 });

  return (
    <>
      <section className="bant py-10">
        <h1 className="text-4xl leading-tight font-extrabold text-balance">
          Model ortalama {sayiYaz(secilen.test_mae)} araç yanılıyor
        </h1>
        <p className="mt-3 max-w-[70ch]">
          Bu, 15 dakikalık sayımdaki hata. En iyi basit kuralın hatası {sayiYaz(kural.test_mae)} araç. Seçilen yöntem:{" "}
          {secilen.ad.toLocaleLowerCase("tr")}. Veri yapay olduğu için gerçek trafikte sonuç farklı olabilir.
        </p>
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-extrabold">Yöntemlerin ortalama hatası</h2>
            <HataCubuklari tavan={tavan}
              satirlar={modeller.map((m) => ({ ad: m.ad, deger: m.test_mae, secili: m.kod === kod }))} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold">Seçilen modelin gün türüne göre hatası</h2>
            <HataCubuklari tavan={tavan}
              satirlar={[
                { ad: "Normal günler", deger: secilen.test_mae_normal, secili: true },
                { ad: "Maç günleri", deger: secilen.test_mae_maç, secili: true },
                { ad: "Kaza günleri", deger: secilen.test_mae_kaza, secili: true },
              ]} />
            <p className="mt-5 max-w-[60ch] text-soluk">
              Kaza günlerinde hata normal günlerin {kat} katı. Kaza önceden bilinemediği için modele kaza bilgisi verilmedi.
            </p>
          </div>
        </div>
      </section>

      <section className="bant bg-yuzey py-10">
        <h2 className="text-2xl font-extrabold">Test verisi hep gelecekten</h2>
        <p className="mt-2 max-w-[70ch]">
          Veri rastgele değil, zamana göre bölündü. Rastgele bölünseydi model, tahmin edeceği saatin hemen öncesini ve
          sonrasını görmüş olurdu.
        </p>
        <ol className="mt-6 grid gap-x-1 gap-y-6 lg:grid-cols-[var(--oran)]"
          style={{ "--oran": DONEMLER.map((d) => `minmax(200px,${gunSayisi(donemler[d.kod])}fr)`).join(" ") } as React.CSSProperties}>
          {DONEMLER.map((d) => (
            <li key={d.kod}>
              <div className={`h-4 ${d.renk}`} />
              <h3 className="mt-3 text-lg font-bold">{d.ad}</h3>
              <p className="font-semibold">{tarihYaz(donemler[d.kod][0])} – {tarihYaz(donemler[d.kod][1])}</p>
              <p className="max-w-[40ch] text-soluk">{d.not}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
