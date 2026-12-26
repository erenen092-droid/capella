/** Henüz yapılmamış özelliğin yer tutucusu */
export default function YapimAsamasinda({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border-2 border-dashed border-soluk p-4 text-soluk">Yapım aşamasında. {children}</p>;
}
