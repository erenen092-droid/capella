import type { Metadata } from "next";
import { notFound } from "next/navigation";
import KavsakAyrinti from "@/bilesenler/KavsakAyrinti";
import { KAVSAKLAR, adres, adrestenAd } from "@/lib/trafik";

type Props = { params: Promise<{ ad: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => KAVSAKLAR.map((ad) => ({ ad: adres(ad) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: adrestenAd((await params).ad) };
}

export default async function KavsakSayfasi({ params }: Props) {
  const ad = adrestenAd((await params).ad);
  if (!ad) notFound();
  return <KavsakAyrinti key={ad} ad={ad} />;
}
