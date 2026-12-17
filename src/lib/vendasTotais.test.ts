import { describe, expect, it } from "bun:test";
import { semLojasDemo, totalizarVendas } from "./vendasTotais";

describe("totais da tela Vendas", () => {
  const vendas = [
    { arquiteto_id: "a", valor_venda: 1500.5, empresas: { demo: false } },
    { arquiteto_id: "a", valor_venda: 600, empresas: { demo: false } },
    { arquiteto_id: "b", valor_venda: 999.99, empresas: { demo: false } },
    { arquiteto_id: "a", valor_venda: 623251.4, empresas: { demo: true } },
  ];

  it("não conta vendas da loja de teste na visão consolidada", () => {
    const t = totalizarVendas(semLojasDemo(vendas));
    expect(t.totalValor).toBeCloseTo(3100.49, 2);
    expect(t.totalPontos).toBe(2);
  });

  it("soma por profissional antes de converter em pontos", () => {
    const t = totalizarVendas(semLojasDemo(vendas));
    expect(t.porProfissional).toEqual([
      { id: "a", vendas: 2, valor: 2100.5, pontos: 2 },
      { id: "b", vendas: 1, valor: 999.99, pontos: 0 },
    ]);
  });
});
