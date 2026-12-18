export type TipoFatura = "mensalidade" | "pontos" | "extras" | "conjunta";

export function tipoFatura(f: { tipo_cobranca?: string; manual?: boolean; tipo_manual?: string; valor_mensalidade?: number | string; valor_pontos_mes?: number | string; valor_extras?: number | string }): TipoFatura {
  const tipo = f.manual ? f.tipo_manual : f.tipo_cobranca;
  if (tipo === "mensalidade" || tipo === "pontos" || tipo === "extras") return tipo;
  return "conjunta";
}

export const nomesTipoFatura: Record<TipoFatura, string> = {
  mensalidade: "Mensalidade", pontos: "Pontos (50%)", extras: "Extras", conjunta: "Conjunta · histórico",
};

export function totalFaturasMes(faturas: { mes: string; valor_total: number | string }[], mes: string) {
  return faturas.filter(f => f.mes === mes).reduce((s, f) => s + Number(f.valor_total), 0);
}