/// <reference types="bun" />
import { describe, expect, it } from "bun:test";
import { filtrarFaturasPorVencimento, periodoVencimentoFaturas } from "./mesFaturas";
describe("mês de vencimento das faturas", () => {
  it("selecionar agosto inclui agosto, não setembro", () => {
    const p = periodoVencimentoFaturas("2026-08");
    expect(["2026-07-31", "2026-08-01", "2026-08-31", "2026-09-01", "2026-09-20"].filter(d => d >= p.inicio && d < p.fimExclusivo)).toEqual(["2026-08-01", "2026-08-31"]);
    expect(p.referencia).toBe("2026-07");
  });
  it("preserva dezembro e usa novembro como referência para geração", () => {
    expect(periodoVencimentoFaturas("2026-12")).toEqual({ inicio: "2026-12-01", fimExclusivo: "2027-01-01", referencia: "2026-11" });
  });
  it("janeiro usa dezembro do ano anterior", () => {
    expect(periodoVencimentoFaturas("2027-01").referencia).toBe("2026-12");
  });
  it("não mistura manuais de novembro com automáticas da competência novembro que vencem em dezembro", () => {
    const faturas = [
      { id: "manual", mes: "2026-11", vencimento: "2026-11-15" },
      { id: "automatica-novembro", mes: "2026-10", vencimento: "2026-11-20" },
      { id: "automatica-dezembro", mes: "2026-11", vencimento: "2026-12-20" },
    ];
    expect(filtrarFaturasPorVencimento(faturas, "2026-11").map(f => f.id)).toEqual(["manual", "automatica-novembro"]);
    expect(filtrarFaturasPorVencimento(faturas, "2026-12").map(f => f.id)).toEqual(["automatica-dezembro"]);
  });
});
