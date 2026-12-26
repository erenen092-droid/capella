import type { Metadata } from "next";
import { Overpass } from "next/font/google";
import { ThemeProvider } from "next-themes";
import Menu from "@/bilesenler/Menu";
import "./globals.css";

const overpass = Overpass({ subsets: ["latin", "latin-ext"], variable: "--font-overpass" });

export const metadata: Metadata = {
  title: { default: "Capella: Kent Trafik Merkezi", template: "%s · Capella" },
  description: "Bursa'daki beş kavşakta bir saat sonrasının trafik yoğunluğu tahmini.",
};

export default function KokDuzen({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={overpass.variable} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <ThemeProvider attribute="class" disableTransitionOnChange>
          <Menu />
          <main className="flex-1">{children}</main>
          <footer className="bant bg-asfalt py-6 text-[15px] text-[#cfd4d7]">
            <p className="max-w-[80ch]">
              Yapay Zekâya Giriş dersi takım projesi. Veriler yapaydır, müşteri dosyasındaki örnekten çoğaltılmıştır.
              Firma ve kişiler hayalidir.
            </p>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
