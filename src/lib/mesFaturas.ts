/** Calendar-only bounds: independent of browser timezone, including year rollover. */
export function periodoVencimentoFaturas(mes: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new Error("Mês inválido");
  const [ano, numero] = mes.split("-").map(Number);
  const proximo = numero === 12 ? `${ano + 1}-01` : `${ano}-${String(numero + 1).padStart(2, "0")}`;
  const referencia = numero === 1 ? `${ano - 1}-12` : `${ano}-${String(numero - 1).padStart(2, "0")}`;
  return { inicio: `${mes}-01`, fimExclusivo: `${proximo}-01`, referencia };
}

/** Keep both the table and its export restricted to the selected due month. */
export function filtrarFaturasPorVencimento<T extends { vencimento: string }>(faturas: T[], mes: string): T[] {
  const { inicio, fimExclusivo } = periodoVencimentoFaturas(mes);
  return faturas.filter(f => f.vencimento >= inicio && f.vencimento < fimExclusivo);
}
