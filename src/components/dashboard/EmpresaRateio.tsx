import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download } from "lucide-react";
import { exportarCSV, formatBRL } from "@/hooks/useFinanceiro";
import { ProfessionalName } from "@/components/ProfessionalAvatar";
import { ordenarPorNome } from "@/lib/ordenar";

type Linha = {
  arquiteto_id: string;
  nome: string;
  vendas_totais?: number;
  vendas_empresa?: number;
  pontos_totais: number;
  pontos_empresa: number;
  percentual: number;
  premio_nome: string | null;
  premio_pontos: number;
  premio_valor: number;
  pontos_excedentes: number;
  custo_total_prof?: number;
  ja_adiantado_total_prof?: number;
  sobra_total_prof?: number;
  custo_proporcional: number;
  ja_adiantado: number;
  saldo_final: number;
};

const EmpresaRateio = ({ empresaId }: { empresaId?: string }) => {
  const [selecionada, setSelecionada] = useState(empresaId ?? "");

  const { data: empresas = [] } = useQuery({
    queryKey: ["empresas-rateio"],
    enabled: !empresaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("empresas")
        .select("id, nome")
        .eq("demo", false);
      if (error) throw error;
      return ordenarPorNome((data || []) as { id: string; nome: string }[], (e) => e.nome);
    },
  });

  useEffect(() => {
    if (empresaId) setSelecionada(empresaId);
    else if (!selecionada && empresas.length > 0) setSelecionada(empresas[0].id);
  }, [empresaId, empresas, selecionada]);

  const alvoId = empresaId || selecionada;
  const empresaNome = empresas.find((e) => e.id === alvoId)?.nome;

  const { data } = useQuery({
    queryKey: ["rateio-premiacao", alvoId],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("get_rateio_premiacao_empresa", {
        _empresa_id: alvoId,
      });
      if (error) throw error;
      return data as { valor_ponto: number; percentual_mensal: number; linhas: Linha[] };
    },
    enabled: !!alvoId,
  });

  const linhas = data?.linhas ?? [];
  const totalProporcional = linhas.reduce((s, l) => s + Number(l.custo_proporcional || 0), 0);
  const totalAdiantado = linhas.reduce((s, l) => s + Number(l.ja_adiantado || 0), 0);
  const totalFinal = linhas.reduce((s, l) => s + Number(l.saldo_final || 0), 0);

  return (
    <Card className="mb-8 bg-card border-border">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Rateio de fechamento da campanha</CardTitle>
            <CardDescription>
              Custo pelos pontos finais de cada profissional, descontado o adiantamento mensal (50% sobre o valor
              lançado) e dividido proporcionalmente à participação da empresa nas vendas do profissional.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!empresaId && empresas.length > 0 && (
              <Select value={alvoId} onValueChange={setSelecionada}>
                <SelectTrigger className="w-[240px]">
                  <SelectValue placeholder="Selecione a empresa" />
                </SelectTrigger>
                <SelectContent>
                  {empresas.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button
              size="sm"
              variant="outline"
              disabled={linhas.length === 0}
              onClick={() =>
                exportarCSV(
                  `rateio-fechamento${empresaNome ? `-${empresaNome}` : ""}`,
                  linhas.map((l) => ({
                    profissional: l.nome,
                    vendas_loja: l.vendas_empresa ?? 0,
                    vendas_totais: l.vendas_totais ?? 0,
                    participacao_pct: l.percentual,
                    pontos_finais: l.pontos_totais,
                    premiacao: l.premio_nome ?? "",
                    custo_proporcional: l.custo_proporcional,
                    ja_adiantado: l.ja_adiantado,
                    a_pagar_fechamento: l.saldo_final,
                  })),
                )
              }
            >
              <Download className="h-4 w-4 mr-2" /> CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-secondary/50 p-4">
            <p className="text-xs text-muted-foreground">Custo proporcional total</p>
            <p className="text-2xl font-bold text-primary">{formatBRL(totalProporcional)}</p>
          </div>
          <div className="rounded-lg border border-border bg-secondary/50 p-4">
            <p className="text-xs text-muted-foreground">Já adiantado (pagamento mensal dos pontos)</p>
            <p className="text-2xl font-bold">{formatBRL(totalAdiantado)}</p>
          </div>
          <div className="rounded-lg border border-border bg-secondary/50 p-4">
            <p className="text-xs text-muted-foreground">A pagar no fim da campanha</p>
            <p className="text-2xl font-bold bg-gradient-gold bg-clip-text text-transparent">
              {formatBRL(totalFinal)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Profissional</TableHead>
                <TableHead className="text-right">Vendas na loja</TableHead>
                <TableHead className="text-right">Pontos finais</TableHead>
                <TableHead className="text-right">Participação</TableHead>
                <TableHead>Premiação atingida</TableHead>
                <TableHead className="text-right">Custo proporcional</TableHead>
                <TableHead className="text-right">Já adiantado</TableHead>
                <TableHead className="text-right">A pagar no fim</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {linhas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    Nenhum profissional pontuado por esta loja ainda.
                  </TableCell>
                </TableRow>
              )}
              {linhas.map((l) => (
                <TableRow key={l.arquiteto_id}>
                  <TableCell className="font-medium"><ProfessionalName professionalId={l.arquiteto_id} name={l.nome} /></TableCell>
                  <TableCell className="text-right whitespace-nowrap">{formatBRL(Number(l.vendas_empresa ?? 0))}</TableCell>
                  <TableCell className="text-right">{Number(l.pontos_totais).toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {Number(l.percentual ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}%
                  </TableCell>
                  <TableCell>
                    {l.premio_nome ? (
                      <Badge variant="outline">
                        {l.premio_nome} · {Number(l.premio_pontos).toLocaleString("pt-BR")} pts
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">Nenhuma ainda</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{formatBRL(Number(l.custo_proporcional))}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(l.ja_adiantado))}</TableCell>
                  <TableCell className="text-right font-semibold text-primary">
                    {formatBRL(Number(l.saldo_final))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <p className="text-xs text-muted-foreground">
          O valor a pagar no fim da campanha corresponde à participação da empresa sobre a sobra da pontuação fechada
          de cada profissional (custo dos pontos finais menos os 50% já adiantados mensalmente pelo grupo).
        </p>
      </CardContent>
    </Card>
  );
};

export default EmpresaRateio;
