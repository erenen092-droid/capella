"use client";

import {
  CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { GUNLUK_ADIM, gunBasi, saatYaz, sayiYaz, veri } from "@/lib/trafik";

type Props = {
  kavsak: string;
  /** Ölçülenler bu ana kadar, tahmin bir saat sonrasına kadar çizilir */
  an: number;
  /** Günün geri kalanında gerçekte ne olduğunu da çiz */
  sonrasi?: boolean;
  /** Bütün günü göster; "şu an" çizgisi olmaz */
  butunGun?: boolean;
};

const ADLAR: Record<string, string> = { gercek: "Ölçülen", sonra: "Ölçülen", tahmin: "Tahmin" };

export default function GunGrafigi({ kavsak, an, sonrasi = false, butunGun = false }: Props) {
  const k = veri.kavsaklar[kavsak];
  const bas = gunBasi(an);
  const hedef = an + veri.ufuk_adim;
  const noktalar = Array.from({ length: GUNLUK_ADIM }, (_, n) => {
    const i = bas + n;
    return {
      n,
      gercek: butunGun || i <= an ? k.gercek[i] : null,
      tahmin: butunGun || i <= hedef ? k.tahmin[i] : null,
      sonra: sonrasi && i >= an ? k.gercek[i] : null,
    };
  });
  // Eksen bütün döneme göre sabit: günler birbiriyle karşılaştırılabilir
  const tavan = Math.ceil((Math.max(...k.gercek, ...k.tahmin.map((t) => t ?? 0)) * 1.04) / 200) * 200;
  const adim = tavan > 1200 ? 400 : 200;
  const degerler = Array.from({ length: Math.floor(tavan / adim) + 1 }, (_, i) => i * adim);
  const cizgi = { dot: false, isAnimationActive: false, type: "linear" } as const;

  return (
    <div>
      <div aria-hidden className="mt-3 mb-2 flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-soluk">
        <span><i className="mr-2 inline-block w-7 border-t-3 border-yazi align-middle" />Ölçülen</span>
        <span><i className="mr-2 inline-block w-7 border-t-3 border-dashed border-vurgu align-middle" />Bir saat önceden tahmin edilen</span>
      </div>
      <div className="h-85 text-[13px]" role="img" aria-label={`${kavsak} kavşağında gün boyunca ölçülen ve tahmin edilen araç sayısı`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 340 }}>
          <LineChart data={noktalar} margin={{ top: 20, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--cizgi)" />
            <XAxis dataKey="n" type="number" domain={[0, GUNLUK_ADIM]} ticks={[0, 24, 48, 72, 96]} tickLine={false}
              tickFormatter={(n: number) => `${String(n / 4).padStart(2, "0")}:00`} stroke="var(--cizgi)" tick={{ fill: "var(--soluk)" }} />
            <YAxis domain={[0, tavan]} ticks={degerler} width={48} axisLine={false} tickLine={false} tickFormatter={sayiYaz} tick={{ fill: "var(--soluk)" }} />
            <ReferenceLine y={k.kapasite * 0.8} stroke="#e5342b" strokeWidth={1.5}
              label={{ value: "Çok yoğun sınırı", position: "insideBottomLeft", fill: "var(--soluk)" }} />
            {!butunGun && (
              <ReferenceLine x={an - bas} stroke="var(--soluk)" label={{ value: "Şu an", position: "top", fill: "var(--soluk)" }} />
            )}
            <Tooltip isAnimationActive={false} cursor={{ stroke: "var(--yazi)" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const olcumler = new Map(payload.filter((p) => p.value != null).map((p) => [ADLAR[String(p.dataKey)], Number(p.value)]));
                return (
                  <div className="rounded-md bg-yazi px-3 py-2 text-sm text-zemin">
                    <b>{saatYaz(bas + Number(label))}</b>
                    {[...olcumler].map(([ad, v]) => <div key={ad}>{ad}: {sayiYaz(v)}</div>)}
                  </div>
                );
              }} />
            <Line {...cizgi} dataKey="sonra" stroke="var(--yazi)" strokeOpacity={0.4} strokeWidth={2} />
            <Line {...cizgi} dataKey="gercek" stroke="var(--yazi)" strokeWidth={2.5} />
            <Line {...cizgi} dataKey="tahmin" stroke="var(--vurgu)" strokeWidth={2.5} strokeDasharray="6 4" />
            {!butunGun && (
              <ReferenceDot x={hedef - bas} y={k.tahmin[hedef] ?? 0} r={6} fill="var(--vurgu)" stroke="var(--zemin)" strokeWidth={2}
                label={{
                  value: sayiYaz(k.tahmin[hedef] ?? 0), position: hedef - bas > 80 ? "left" : "right",
                  fill: "var(--yazi)", fontSize: 17, fontWeight: 800,
                }} />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
