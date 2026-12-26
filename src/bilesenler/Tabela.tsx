import { KAVSAKLAR, saatYaz, sayiYaz, tahminAl, veri } from "@/lib/trafik";
import Lamba from "./Lamba";

// Dik yukarı = hızla artıyor, yatay = aynı, aşağı = azalıyor
const okAcisi = (fark: number) => 90 - Math.round(Math.max(-1, Math.min(1, fark / 0.25)) * 2) * 45;

type Props = { an: number; kavsak: string; kavsakSec: (ad: string) => void };

export default function Tabela({ an, kavsak, kavsakSec }: Props) {
  return (
    <div className="tabela self-start px-4 pt-6 pb-5 sm:px-5.5">
      <h2 className="px-2.5 pb-3 text-[28px] leading-tight font-extrabold">{saatYaz(an + veri.ufuk_adim)} için tahmin</h2>
      <ul>
        {KAVSAKLAR.map((ad) => {
          const { simdi, sonra, duzey } = tahminAl(ad, an);
          const aci = okAcisi((sonra - simdi) / veri.kavsaklar[ad].kapasite);
          return (
            <li key={ad} className="border-t-2 border-white/35">
              <button type="button" aria-pressed={ad === kavsak} onClick={() => kavsakSec(ad)}
                className="grid w-full grid-cols-[26px_30px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2.5 py-2.5 text-start transition-colors hover:bg-white/12 aria-pressed:bg-white aria-pressed:text-[#06416d]">
                <Lamba duzey={duzey} />
                <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden className="transition-transform duration-300"
                  style={{ transform: `rotate(${aci}deg)` }}>
                  <path d="M15 2l10 11h-6.5v15h-7V13H5z" fill="currentColor" />
                </svg>
                <span>
                  <strong className="block text-[21px] leading-tight font-bold">{ad}</strong>
                  <span className="text-[15px] font-semibold">{duzey.ad}</span>
                </span>
                <b className="text-[28px] leading-none font-extrabold tabular-nums">{sayiYaz(sonra)}</b>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="border-t-2 border-white/35 px-2.5 pt-3 text-sm">
        Oklar şu ana göre değişimi gösterir. Sayılar 15 dakikada geçen araçtır.
      </p>
    </div>
  );
}
