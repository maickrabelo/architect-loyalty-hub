export function pontosDoTotal(valorVendas: number | string | null | undefined): number {
  const total = Number(valorVendas) || 0;
  if (total <= 0) return 0;
  return Math.floor(total / 1000);
}

export function cobrancaMensalPontos(
  valorVendas: number,
  valorPonto: number,
  percentualMensal: number,
): number {
  if (valorVendas <= 0 || valorPonto <= 0 || percentualMensal <= 0) return 0;
  return Math.round(((valorVendas / 1000) * valorPonto * (percentualMensal / 100)) * 100) / 100;
}

export type RateioInput = {
  vendasTotais: number;
  vendasEmpresa: number;
  valorPonto: number;
  percentualMensal: number;
  custoTotalOverride?: number;
};

export function calcularRateioFechamento({
  vendasTotais,
  vendasEmpresa,
  valorPonto,
  percentualMensal,
  custoTotalOverride,
}: RateioInput) {
  const pontosTotais = pontosDoTotal(vendasTotais);
  const custoTotal = custoTotalOverride ?? Math.round(pontosTotais * valorPonto * 100) / 100;
  const jaAdiantadoTotal = cobrancaMensalPontos(vendasTotais, valorPonto, percentualMensal);
  const sobraTotal = Math.max(0, Math.round((custoTotal - jaAdiantadoTotal) * 100) / 100);
  const participacao = vendasTotais > 0 ? vendasEmpresa / vendasTotais : 0;
  const percentual = Math.round(participacao * 10000) / 100;
  const jaAdiantadoEmpresa = cobrancaMensalPontos(vendasEmpresa, valorPonto, percentualMensal);
  const saldoFinalEmpresa = Math.round(sobraTotal * participacao * 100) / 100;
  return {
    pontosTotais,
    custoTotal,
    jaAdiantadoTotal,
    sobraTotal,
    percentual,
    jaAdiantadoEmpresa,
    saldoFinalEmpresa,
  };
}