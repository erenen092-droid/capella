import type { Duzey } from "@/lib/trafik";

/** Trafik lambası: üst = çok yoğun, orta = yoğun, alt = akıcı */
export default function Lamba({ duzey }: { duzey: Duzey }) {
  const yanan = { cok: 0, orta: 1, az: 2 }[duzey.kod];
  return (
    <svg width="26" height="44" viewBox="0 0 26 44" aria-hidden>
      <rect x="3" width="20" height="44" rx="6" fill="#14171a" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="13" cy={9 + i * 13} r="5" className="transition-[fill] duration-300"
          fill={i === yanan ? duzey.renk : "#50565b"} />
      ))}
    </svg>
  );
}
