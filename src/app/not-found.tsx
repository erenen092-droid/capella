import Link from "next/link";

export default function Bulunamadi() {
  return (
    <section className="bant py-16">
      <h1 className="text-4xl font-extrabold">Bu yol kapalı</h1>
      <p className="mt-3">Aradığın sayfa ya da kavşak yok.</p>
      <Link href="/" className="mt-6 inline-block font-bold text-vurgu underline underline-offset-4">Kontrol merkezine dön</Link>
    </section>
  );
}
