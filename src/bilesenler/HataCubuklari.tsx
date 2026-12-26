import { sayiYaz } from "@/lib/trafik";

type Satir = { ad: string; deger: number; secili: boolean };

export default function HataCubuklari({ satirlar, tavan }: { satirlar: Satir[]; tavan: number }) {
  return (
    <dl className="mt-5 grid gap-4">
      {satirlar.map((s) => (
        <div key={s.ad} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
          <dt className={s.secili ? "font-bold" : ""}>{s.ad}</dt>
          <dd className="font-bold tabular-nums">{sayiYaz(s.deger)} araç</dd>
          <div aria-hidden className={`col-span-2 h-3 rounded-r ${s.secili ? "bg-vurgu" : "bg-soluk"}`}
            style={{ width: `${(s.deger / tavan) * 100}%` }} />
        </div>
      ))}
    </dl>
  );
}
