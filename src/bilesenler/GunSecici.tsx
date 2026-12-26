import { GUNLUK_ADIM, GUN_SAYISI, gunYaz } from "@/lib/trafik";

export default function GunSecici({ gun, sec }: { gun: number; sec: (gun: number) => void }) {
  return (
    <label className="grid gap-1.5 font-semibold">
      Gün
      <select value={gun} onChange={(e) => sec(Number(e.target.value))}
        className="min-h-11 w-full rounded-md border border-soluk bg-zemin px-3">
        {Array.from({ length: GUN_SAYISI }, (_, g) => <option key={g} value={g}>{gunYaz(g * GUNLUK_ADIM)}</option>)}
      </select>
    </label>
  );
}
