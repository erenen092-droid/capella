"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

const SAYFALAR = [
  { href: "/", ad: "Kontrol merkezi" },
  { href: "/model", ad: "Model" },
];

export default function Menu() {
  const yol = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="bant sticky top-0 z-20 flex min-h-16 flex-wrap items-center gap-x-6 bg-asfalt text-white">
      <Link href="/" className="flex items-center gap-2.5 py-3 text-2xl font-extrabold">
        <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
          <rect width="32" height="32" rx="7" fill="#0b69ad" />
          <path d="M16 5l9 10h-5.5v12h-7V15H7z" fill="#fff" />
        </svg>
        Capella
      </Link>
      <nav aria-label="Sayfalar" className="order-last flex w-full gap-6 sm:order-none sm:w-auto">
        {SAYFALAR.map((s) => (
          <Link key={s.href} href={s.href} aria-current={yol === s.href ? "page" : undefined}
            className="flex min-h-11 items-center border-b-4 border-transparent pt-1 font-semibold text-[#cfd4d7] transition-colors hover:text-white aria-[current=page]:border-white aria-[current=page]:text-white">
            {s.ad}
          </Link>
        ))}
      </nav>
      <button type="button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        aria-label="Açık ya da koyu temaya geç"
        className="ml-auto grid size-11 place-items-center rounded-md hover:bg-white/10">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
        </svg>
      </button>
    </header>
  );
}
