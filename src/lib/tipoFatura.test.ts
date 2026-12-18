/// <reference types="bun" />
import { describe, expect, it } from "bun:test";
import { tipoFatura, totalFaturasMes } from "./tipoFatura";

describe("controle de faturas separadas", () => {
  it("identifica mensalidade e pontos individualmente", () => {
    expect(tipoFatura({ tipo_cobranca: "mensalidade" })).toBe("mensalidade");
    expect(tipoFatura({ tipo_cobranca: "pontos" })).toBe("pontos");
  });
  it("preserva a identificação do histórico conjunto e das manuais", () => {
    expect(tipoFatura({ tipo_cobranca: "conjunta" })).toBe("conjunta");
    expect(tipoFatura({ manual: true, tipo_manual: "mensalidade", tipo_cobranca: "conjunta" })).toBe("mensalidade");
  });
  it("soma todas as cobranças do mês no relatório, sem contar outro mês", () => {
    expect(totalFaturasMes([{ mes: "2026-10", valor_total: 1621 }, { mes: "2026-10", valor_total: "5360.00" }, { mes: "2026-11", valor_total: 100 }], "2026-10")).toBe(6981);
  });
});