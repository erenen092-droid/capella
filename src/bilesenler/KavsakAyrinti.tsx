"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ACILIS_ANI, GUNLUK_ADIM, KAVSAKLAR, adres, gunBasi, gunOzeti, gunYaz, saatYaz, saatlikOrtalama, sayiYaz, veri,
} from "@/lib/trafik";
import GunGrafigi from "./GunGrafigi";
import GunSecici from "./GunSecici";

function SaatCubuklari({ ad, degerler, tavan }: { ad: string; degerler: number[]; tavan: number }) {
  const zirve = degerler.indexOf(Math.max(...degerler));
  const saat = (s: number) => `${String(s).padStart(2, "0")}:00`;
  return (
    <div className="min-w-0">
      <h3 className="text-lg font-bold">{ad}: en yoğun saat {saat(zirve)}</h3>
      <p className="text-soluk">Bu saatte 15 dakikada ortalama {sayiYaz(degerler[zirve])} araç geçiyor.</p>
      <ol className="mt-4 flex h-44 items-end gap-0.5" aria-label={`${ad} saat başına ortalama araç`}>
        {degerler.map((v, s) => (
          <li key={s} title={`${saat(s)}: ${sayiYaz(v)} araç`} className="flex h-full flex-1 items-end">
            <span className="sr-only">{saat(s)}: {sayiYaz(v)} araç</span>
            <div className={`w-full rounded-t ${s === zirve ? "bg-vurgu" : "bg-soluk/60"}`} style={{ height: `${(v / tavan) * 100}%` }} />
          </li>
        ))}
      </ol>
      <div aria-hidden className="mt-1 flex justify-between text-[13px] text-soluk">
        {["00:00", "06:00", "12:00", "18:00", "24:00"].map((t) => <span key={t}>{t}</span>)}
      </div>
    </div>
  );
}

export default function KavsakAyrinti({ ad }: { ad: string }) {
  const [gun, setGun] = useState(gunBasi(ACILIS_ANI) / GUNLUK_ADIM);
  const bas = gun * GUNLUK_ADIM;
  const { hata, enYogun, enYogunSayi } = gunOzeti(ad, gun);
  const haftaIci = saatlikOrtalama(ad, false);
  const haftaSonu = saatlikOrtalama(ad, true);
  const tavan = Math.max(...haftaIci, ...haftaSonu);

  return (
    <>
      <section className="bant py-8">
        <nav aria-label="Kavşaklar" className="flex flex-wrap gap-2">
          {KAVSAKLAR.map((k) => (
            <Link key={k} href={`/kavsak/${adres(k)}`} aria-current={k === ad ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-md border border-soluk px-3.5 font-semibold transition-colors hover:bg-yuzey aria-[current=page]:border-tabela aria-[current=page]:bg-tabela aria-[current=page]:text-white">
              {k}
            </Link>
          ))}
        </nav>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold">{ad}</h1>
            <p className="mt-1 text-soluk">Kapasite: 15 dakikada {sayiYaz(veri.kavsaklar[ad].kapasite)} araç</p>
          </div>
          <div className="w-52"><GunSecici gun={gun} sec={setGun} /></div>
        </div>
        <p className="mt-5 max-w-[70ch]" aria-live="polite">
          {gunYaz(bas)} günü tahminler ortalama {sayiYaz(hata)} araç yanıldı. Günün en yoğun anı {saatYaz(enYogun)}, 15
          dakikada {sayiYaz(enYogunSayi)} araç.
        </p>
        <GunGrafigi kavsak={ad} an={bas} butunGun />
      </section>

      <section className="bant bg-yuzey py-10">
        <h2 className="text-2xl font-extrabold">Saatlere göre yoğunluk</h2>
        <p className="mt-1 text-soluk">4 – 31 Mayıs ortalaması</p>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <SaatCubuklari ad="Hafta içi" degerler={haftaIci} tavan={tavan} />
          <SaatCubuklari ad="Hafta sonu" degerler={haftaSonu} tavan={tavan} />
        </div>
      </section>
    </>
  );
}
