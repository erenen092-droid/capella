"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ACILIS_ANI, GUNLUK_ADIM, KAVSAKLAR, SON_ADIM, adres, gunBasi, gunYaz, saatYaz, sayiYaz, sonrakiAn, tahminAl, veri,
} from "@/lib/trafik";
import GunGrafigi from "./GunGrafigi";
import GunSecici from "./GunSecici";
import Tabela from "./Tabela";
import TakimOzellikleri from "./TakimOzellikleri";

function baslik(an: number) {
  const saat = saatYaz(an + veri.ufuk_adim);
  const cokYogun = KAVSAKLAR.filter((ad) => tahminAl(ad, an).duzey.kod === "cok");
  if (cokYogun.length === 0) return `Saat ${saat} için çok yoğun kavşak beklenmiyor`;
  if (cokYogun.length === 1) return `Saat ${saat} için ${cokYogun[0]} çok yoğun görünüyor`;
  return `Saat ${saat} için ${cokYogun.length} kavşak çok yoğun görünüyor`;
}

function ozet(kavsak: string, an: number, sonrasi: boolean) {
  const { simdi, sonra, gerceklesen } = tahminAl(kavsak, an);
  const yuzde = Math.round(((sonra - simdi) / Math.max(simdi, 1)) * 100);
  const degisim = Math.abs(yuzde) < 5 ? "Belirgin bir değişim beklenmiyor."
    : `Bu, %${Math.abs(yuzde)} ${yuzde > 0 ? "artış" : "azalış"} demek.`;
  const gercek = sonrasi ? ` Gerçekte ${sayiYaz(gerceklesen)} araç geçti.` : "";
  return `Şu an 15 dakikada ${sayiYaz(simdi)} araç geçiyor, bir saat sonra ${sayiYaz(sonra)} bekleniyor. ${degisim}${gercek}`;
}

export default function KontrolMerkezi() {
  const [an, setAn] = useState(ACILIS_ANI);
  const [kavsak, setKavsak] = useState("Acemler");
  const [sonrasi, setSonrasi] = useState(false);
  const [oynuyor, setOynuyor] = useState(false);

  useEffect(() => {
    if (!oynuyor) return;
    const z = setTimeout(() => {
      const sonraki = sonrakiAn(an);
      if (sonraki === null) setOynuyor(false);
      else setAn(sonraki);
    }, 700);
    return () => clearTimeout(z);
  }, [oynuyor, an]);

  const zamaniSec = (yeni: number) => { setOynuyor(false); setAn(yeni); };

  return (
    <>
      <section className="bant py-8">
        <h1 className="text-[28px] leading-tight font-extrabold text-balance sm:text-4xl">{baslik(an)}</h1>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-3 md:grid-cols-[13rem_minmax(0,1fr)_auto] md:gap-x-6">
          <GunSecici gun={gunBasi(an) / GUNLUK_ADIM} sec={(g) => zamaniSec(g * GUNLUK_ADIM + (an % GUNLUK_ADIM))} />
          <label className="order-last col-span-2 grid gap-1.5 font-semibold md:order-none md:col-span-1">
            <span>Şu an: <b className="font-extrabold tabular-nums">{saatYaz(an)}</b></span>
            <input type="range" className="yol" min={0} max={SON_ADIM} value={an % GUNLUK_ADIM} aria-valuetext={saatYaz(an)}
              onChange={(e) => zamaniSec(gunBasi(an) + Number(e.target.value))} />
          </label>
          <button type="button" aria-pressed={oynuyor} onClick={() => setOynuyor(!oynuyor)}
            className="min-h-11 min-w-37 rounded-md bg-yazi px-4 font-bold text-zemin transition-opacity hover:opacity-85">
            {oynuyor ? "Durdur" : "Zamanı oynat"}
          </button>
        </div>

        <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
          <Tabela an={an} kavsak={kavsak} kavsakSec={setKavsak} />
          <div className="min-w-0">
            <h2 className="text-[28px] leading-tight font-extrabold">{kavsak}, {gunYaz(an)}</h2>
            <p className="mt-2 max-w-[62ch]">{ozet(kavsak, an, sonrasi)}</p>
            <GunGrafigi kavsak={kavsak} an={an} sonrasi={sonrasi} />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5">
                <input type="checkbox" className="size-5 accent-vurgu" checked={sonrasi} onChange={(e) => setSonrasi(e.target.checked)} />
                Sonradan ne olduğunu da göster
              </label>
              <Link href={`/kavsak/${adres(kavsak)}`} className="inline-flex min-h-11 items-center font-bold text-vurgu underline underline-offset-4">
                {kavsak} ayrıntısı
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TakimOzellikleri kavsak={kavsak} an={an} hedef={an + veri.ufuk_adim} kavsakSec={setKavsak} />
    </>
  );
}
