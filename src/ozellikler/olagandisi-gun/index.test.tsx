import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { veri } from "@/lib/trafik";
import OlagandisiGun from "./index";

const ciz = (kavsak: string, an: number) => renderToString(
  <OlagandisiGun kavsak={kavsak} an={an} hedef={an + veri.ufuk_adim} kavsakSec={() => {}} />,
);

describe("olağandışı gün tespiti", () => {
  it("maç gününü takvimden gösterir", () => {
    const html = ciz("Acemler", 6 * 96 + 68);
    expect(html).toContain("Maç günü");
    expect(html).toContain("özel gün takviminde maç kaydı var");
  });

  it("Acemler'de 7 Mayıs kazasını yalnızca iki ölçümden sonra gösterir", () => {
    expect(ciz("Acemler", 3 * 96 + 75)).toContain("Normal");
    expect(ciz("Acemler", 3 * 96 + 76)).toContain("Olası kaza");
  });

  it("Mayıs test döneminin karnesini gösterir", () => {
    const html = ciz("Acemler", 0);
    expect(html).toContain("kazanın ");
    expect(html).toContain("’sı yakalandı");
    expect(html).toContain("yanlış alarm");
  });
});
