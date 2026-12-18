import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatBRL, labelMes, listaMeses } from "@/hooks/useFinanceiro";
import { LinhaBoleto, statusBoleto } from "@/components/financeiro/BoletosFatura";
import { nomesTipoFatura, tipoFatura, totalFaturasMes } from "@/lib/tipoFatura";

const statusCor = (status: string) =>
  ({
    paga: "bg-emerald-600/15 text-emerald-700 border-emerald-600/30",
    aberta: "bg-amber-500/15 text-amber-700 border-amber-500/30",
    parcial: "bg-sky-500/15 text-sky-700 border-sky-500/30",
    vencida: "bg-destructive/15 text-destructive border-destructive/30",
  } as Record<string, string>)[status] ?? "bg-muted text-muted-foreground";

const dataBR = (d?: string | null) => (d ? new Date(d + "T12:00:00").toLocaleDateString("pt-BR") : "—");

const EmpresaFinanceiro = ({ empresaId }: { empresaId: string }) => {
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const meses = listaMeses(24);

  const { data: faturas = [] } = useQuery({
    queryKey: ["empresa-faturas", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("faturas")
        .select("*, fatura_itens(tipo, descricao, valor)")
        .eq("empresa_id", empresaId)
        .order("mes", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!empresaId,
  });

  const { data: boletos = [] } = useQuery({
    queryKey: ["empresa-boletos", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("boletos")
        .select("*, faturas(mes)")
        .eq("empresa_id", empresaId)
        .in("status", ["emitido", "pago"])
        .order("vencimento", { ascending: false })
        .limit(24);
      if (error) throw error;
      return data || [];
    },
    enabled: !!empresaId,
  });

  const { data: saldo } = useQuery({
    queryKey: ["empresa-saldo", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saldo_campanha")
        .select("*")
        .eq("empresa_id", empresaId)
        .order("ano", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: relatorio } = useQuery({
    queryKey: ["empresa-relatorio", empresaId, mes],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_relatorio_financeiro_empresa", {
        _empresa_id: empresaId,
        _mes: mes,
      });
      if (error) throw error;
      return data as any;
    },
    enabled: !!empresaId,
  });

  const totalDoMes = totalFaturasMes(faturas, mes);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Minhas faturas</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mês</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Pontos</TableHead>
                <TableHead className="text-right">Mensalidade</TableHead>
                <TableHead className="text-right">Pontos (mês)</TableHead>
                <TableHead className="text-right">Extras</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Venc. mensalidade</TableHead>
                <TableHead>Venc. pontos (50%)</TableHead>
                <TableHead>Venc. extras</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {faturas.length === 0 && (
                <TableRow><TableCell colSpan={11} className="py-8 text-center text-muted-foreground">Nenhuma fatura emitida.</TableCell></TableRow>
              )}
              {faturas.map((f: any) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{labelMes(f.mes)}</TableCell>
                  <TableCell>{nomesTipoFatura[tipoFatura(f)]}</TableCell>
                  <TableCell className="text-right">{Number(f.pontos).toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(f.valor_mensalidade))}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(f.valor_pontos_mes))}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(f.valor_extras))}</TableCell>
                  <TableCell className="text-right font-semibold">{formatBRL(Number(f.valor_total))}</TableCell>
                  <TableCell>{Number(f.valor_mensalidade) > 0 ? dataBR(f.vencimento_mensalidade ?? f.vencimento) : "—"}</TableCell>
                  <TableCell>{Number(f.valor_pontos_mes) > 0 ? dataBR(f.vencimento) : "—"}</TableCell>
                  <TableCell>{Number(f.valor_extras) > 0 ? dataBR(f.vencimento_extras ?? f.vencimento) : "—"}</TableCell>
                  <TableCell><Badge variant="outline" className={statusCor(f.status)}>{f.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {boletos.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Meus boletos</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {boletos.map((b: any) => (
              <div key={b.id} className="rounded-lg border p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium capitalize">{b.tipo} · {labelMes(b.faturas?.mes ?? "")}</span>
                  <span>{formatBRL(Number(b.valor))} · vence {dataBR(b.vencimento)}</span>
                  <Badge variant="outline" className={statusBoleto(b.status)}>{b.status}</Badge>
                </div>
                {b.status === "emitido" && <LinhaBoleto b={b} />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {saldo && (
        <Card>
          <CardHeader><CardTitle className="text-base">Lançamento pontos mensal {saldo.ano}</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <p>Valor (50% diferidos): <strong>{formatBRL(Number(saldo.valor_acumulado))}</strong></p>
            <p>Já pago: {formatBRL(Number(saldo.valor_pago))}</p>
            <p>
              A pagar no fim da campanha:{" "}
              <strong>{formatBRL(Number(saldo.valor_acumulado) - Number(saldo.valor_pago))}</strong>
              {saldo.vencimento && ` · até ${new Date(saldo.vencimento + "T12:00:00").toLocaleDateString("pt-BR")}`}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Relatório financeiro do mês</CardTitle>
          <Select value={mes} onValueChange={setMes}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>{meses.map((m) => <SelectItem key={m} value={m}>{labelMes(m)}</SelectItem>)}</SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {!relatorio?.disponivel ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              O relatório de {labelMes(mes)} será liberado após o fechamento do caixa pelo gestor financeiro.
            </p>
          ) : (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold mb-2">Composição da sua fatura</h4>
                <Table>
                  <TableHeader>
                    <TableRow><TableHead>Item</TableHead><TableHead className="text-right">Valor</TableHead></TableRow>
                  </TableHeader>
                  <TableBody>
                    {(relatorio.itens ?? []).map((i: any, idx: number) => (
                      <TableRow key={idx}>
                        <TableCell>{i.descricao}</TableCell>
                        <TableCell className="text-right">{formatBRL(Number(i.valor))}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell className="font-semibold">Total</TableCell>
                      <TableCell className="text-right font-semibold">{formatBRL(totalDoMes)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground">Total esperado do programa</p>
                  <p className="text-lg font-semibold">{formatBRL(Number(relatorio.programa?.total_esperado ?? 0))}</p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground">Pontos distribuídos no programa</p>
                  <p className="text-lg font-semibold">{Number(relatorio.programa?.total_pontos ?? 0).toLocaleString("pt-BR")}</p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground">Inadimplência do mês</p>
                  <p className="text-lg font-semibold">{formatBRL(Number(relatorio.programa?.inadimplencia ?? 0))}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Os valores do programa são apresentados de forma consolidada; a inadimplência é agregada e não identifica empresas.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmpresaFinanceiro;
