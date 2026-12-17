import { pontosDoTotal } from "@/lib/pontuacao";

export type VendaTotalizavel = {
  arquiteto_id: string;
  valor_venda: number | string;
  empresas?: { demo?: boolean | null } | null;
};

/** Visões consolidadas (gestor/financeiro) não contam lojas de teste, como a Visão Geral. */
export function semLojasDemo<T extends VendaTotalizavel>(vendas: T[]): T[] {
  return vendas.filter(v => !v.empresas?.demo);
}

/** Valor total e pontos: soma por profissional e só então converte em pontos. */
export function totalizarVendas(vendas: VendaTotalizavel[]) {
  const m = new Map<string, { id: string; vendas: number; valor: number; pontos: number }>();
  let totalValor = 0;
  for (const v of vendas) {
    const valor = Number(v.valor_venda) || 0;
    totalValor += valor;
    const r = m.get(v.arquiteto_id) ?? { id: v.arquiteto_id, vendas: 0, valor: 0, pontos: 0 };
    r.vendas++;
    r.valor += valor;
    m.set(v.arquiteto_id, r);
  }
  const porProfissional = [...m.values()]
    .map(r => ({ ...r, pontos: pontosDoTotal(r.valor) }))
    .sort((a, b) => b.pontos - a.pontos);
  const totalPontos = porProfissional.reduce((s, r) => s + r.pontos, 0);
  return { totalValor, totalPontos, porProfissional };
}
