/// <reference types="bun" />
import { describe, expect, it } from "bun:test";
import { pagamentoFaturaSchema } from "./pagamentoFatura";
const base = { faturaId: "da625957-964c-4331-9419-f5532e7e7dd8", valor: 40, data: "2026-12-17" };
describe("data do pagamento", () => {
  it("preserva a data escolhida, diferente da data de registro", () => {
    expect(pagamentoFaturaSchema.parse(base).data).toBe("2026-12-17");
  });
  it("exige uma data de calendário válida", () => {
    expect(pagamentoFaturaSchema.safeParse({ ...base, data: "" }).success).toBe(false);
    expect(pagamentoFaturaSchema.safeParse({ ...base, data: "2026-02-30" }).success).toBe(false);
  });
  it("valida o valor recebido antes do registro", () => {
    expect(pagamentoFaturaSchema.safeParse({ ...base, valor: -1 }).success).toBe(false);
    expect(pagamentoFaturaSchema.safeParse({ ...base, valor: 1.234 }).success).toBe(false);
  });
  it("aceita integralmente o recebimento com juros de R$ 1.702,00", () => {
    expect(pagamentoFaturaSchema.parse({ ...base, valor: 1702, data: "2026-10-30" })).toEqual({
      ...base, valor: 1702, data: "2026-10-30",
    });
  });
});
