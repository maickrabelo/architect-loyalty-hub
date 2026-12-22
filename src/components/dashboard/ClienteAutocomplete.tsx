import { useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { buscaCliente, nomesClientesUnicos } from "@/lib/clientesSugestoes";

type Props = { empresaId?: string; value: string; onChange: (nome: string) => void; disabled?: boolean };

export function ClienteAutocomplete({ empresaId, value, onChange, disabled }: Props) {
  const id = useId();
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const [termo, setTermo] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setTermo(value.trim()), 250);
    return () => clearTimeout(timer);
  }, [value]);
  const consulta = useQuery({
    queryKey: ["clientes-sugestoes", empresaId, termo],
    enabled: !!empresaId && !!termo && aberto && !disabled,
    queryFn: async () => {
      const { data, error } = await supabase.from("vendas")
        .select("cliente_nome").eq("empresa_id", empresaId!)
        .ilike("cliente_nome", buscaCliente(termo))
        .order("cliente_nome").order("id").limit(40);
      if (error) throw error;
      return nomesClientesUnicos(data || []);
    },
    staleTime: 0,
  });
  const nomes = termo === value.trim() ? consulta.data || [] : [];
  const mostrar = aberto && !!value.trim() && !disabled;
  const selecionar = (nome: string) => { onChange(nome); setAberto(false); setAtivo(-1); };
  return (
    <div className="relative" onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) { setAberto(false); setAtivo(-1); }
    }}>
      <Input
        id="cliente-nome" role="combobox" aria-label="Cliente do profissional"
        aria-autocomplete="list" aria-expanded={mostrar} aria-controls={mostrar ? id : undefined}
        aria-activedescendant={mostrar && ativo >= 0 && nomes[ativo] ? `${id}-${ativo}` : undefined}
        autoComplete="off" placeholder="Nome do cliente" value={value} disabled={disabled} required
        className="bg-secondary"
        onChange={(e) => { onChange(e.target.value); setAberto(true); setAtivo(-1); }}
        onFocus={() => setAberto(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") { setAberto(false); setAtivo(-1); }
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && nomes.length) {
            e.preventDefault(); setAberto(true);
            setAtivo((n) => e.key === "ArrowDown" ? (n + 1) % nomes.length : (n <= 0 ? nomes.length - 1 : n - 1));
          }
          if (e.key === "Enter" && mostrar && nomes[ativo]) { e.preventDefault(); selecionar(nomes[ativo]); }
        }}
      />
      {mostrar && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md">
          <ul id={id} role="listbox" aria-label="Sugestões de clientes" className="max-h-56 overflow-y-auto py-1">
            {nomes.map((nome, i) => (
              <li key={nome} id={`${id}-${i}`} role="option" aria-selected={ativo === i}
                className={`cursor-pointer px-3 py-2 text-sm hover:bg-accent ${ativo === i ? "bg-accent" : ""}`}
                onMouseDown={(e) => e.preventDefault()} onClick={() => selecionar(nome)}>{nome}</li>
            ))}
          </ul>
          {!nomes.length && <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
            {consulta.isError ? "Não foi possível buscar sugestões. Você pode digitar o nome normalmente." : consulta.isFetching || termo !== value.trim() ? "Buscando clientes…" : "Nenhum cliente encontrado. Você pode usar o nome digitado."}
          </p>}
        </div>
      )}
    </div>
  );
}