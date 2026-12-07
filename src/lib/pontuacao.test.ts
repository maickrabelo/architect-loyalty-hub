import { describe, expect, test } from "bun:test";
import { calcularRateioFechamento, cobrancaMensalPontos, pontosDoTotal } from "./pontuacao";

describe("regras de pontuação e cobrança", () => {
  test("France Helen mantém 714 pontos nas vendas comprovadas, incluindo dezembro", () => {
    const vendasComprovadas = [
      27194.4, 16578.8, 11000, 30000, 125000, 56300, 113000, 1107.38,
      2880, 7790, 15450, 77169.73, 7000, 11536.8, 7566.8, 7911.85,
      29800, 6300, 4500, 12663, 6000, 10400, 102148.56, 671.5,
      7500, 8939.41, 7650,
    ];
    const total = vendasComprovadas.reduce((soma, valor) => soma + valor, 0);
    expect(total).toBeCloseTo(714058.23, 2);
    expect(pontosDoTotal(total)).toBe(714);
  });

  test("Lorena com R$ 5.004.168,80 em vendas soma 5.004 pontos no total", () => {
    expect(pontosDoTotal(5_004_168.8)).toBe(5004);
    expect(pontosDoTotal(0)).toBe(0);
    expect(pontosDoTotal(-500)).toBe(0);
  });

  test("fatura mensal de pontos cobra 50% sobre o valor total lançado (R$ 152.320,00 -> R$ 761,60)", () => {
    expect(cobrancaMensalPontos(152_320, 10, 50)).toBe(761.6);
  });

  test("rateio de fechamento divide o saldo proporcionalmente à participação em valor vendido", () => {
    const empresas = [
      { nome: "A", vendas: 2_000_000, pctEsperado: 39.96 },
      { nome: "B", vendas: 1_800_000, pctEsperado: 35.96 },
      { nome: "C", vendas: 1_205_000, pctEsperado: 24.08 },
    ];
    const vendasTotais = 5_005_000;

    // Regra com pontos finais exatos (5.005 pts x R$ 10 = R$ 50.050,00)
    const rA = calcularRateioFechamento({ vendasTotais, vendasEmpresa: 2_000_000, valorPonto: 10, percentualMensal: 50 });
    expect(rA.pontosTotais).toBe(5005);
    expect(rA.custoTotal).toBe(50_050);
    expect(rA.jaAdiantadoTotal).toBe(25_025);
    expect(rA.sobraTotal).toBe(25_025);
    expect(rA.percentual).toBe(39.96);

    // Exemplo numérico com sobra de R$ 24.975,00 dividida em 39,96% / 35,96% / 24,08%
    const resultados = empresas.map((e) => ({
      ...e,
      ...calcularRateioFechamento({
        vendasTotais,
        vendasEmpresa: e.vendas,
        valorPonto: 10,
        percentualMensal: 50,
        custoTotalOverride: 50_000,
      }),
    }));
    expect(resultados.map((r) => r.percentual)).toEqual([39.96, 35.96, 24.08]);
    expect(resultados[0].sobraTotal).toBe(24_975);
    expect(resultados[0].saldoFinalEmpresa).toBe(9980.02);
    expect(resultados[1].saldoFinalEmpresa).toBe(8982.02);
    expect(resultados[2].saldoFinalEmpresa).toBe(6012.96);
    expect(
      Math.round(resultados.reduce((s, r) => s + r.saldoFinalEmpresa, 0) * 100) / 100,
    ).toBe(24_975);
  });
});