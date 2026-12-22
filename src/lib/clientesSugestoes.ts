export function buscaCliente(termo: string) {
  return `%${termo.trim().replace(/[\\%_]/g, "\\$&")}%`;
}

export function nomesClientesUnicos(rows: { cliente_nome: string | null }[]) {
  const nomes = new Map<string, string>();
  for (const row of rows) {
    const nome = row.cliente_nome?.trim();
    if (nome && !nomes.has(nome.toLocaleLowerCase("pt-BR"))) {
      nomes.set(nome.toLocaleLowerCase("pt-BR"), nome);
    }
  }
  return [...nomes.values()].slice(0, 8);
}