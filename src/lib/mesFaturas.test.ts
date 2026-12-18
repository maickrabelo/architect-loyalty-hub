/// <reference types="bun" />
import { describe, expect, it } from "bun:test";
import { periodoVencimentoFaturas } from "./mesFaturas";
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
});
