import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Download, RefreshCw, Loader2, Plus, CalendarIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFaturas, useCaixa, formatBRL, labelMes, exportarCSV } from "@/hooks/useFinanceiro";
import { statusBadge } from "./FinanceiroResumo";
import BoletosFatura from "./BoletosFatura";
import { ordenarPorNome } from "@/lib/ordenar";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { pagamentoFaturaSchema } from "@/lib/pagamentoFatura";
import { filtrarFaturasPorVencimento, periodoVencimentoFaturas } from "@/lib/mesFaturas";
import { nomesTipoFatura, tipoFatura } from "@/lib/tipoFatura";

const dataBR = (d?: string | null) => (d ? new Date(d + "T12:00:00").toLocaleDateString("pt-BR") : "—");

const FinanceiroFaturas = ({ mes, caixaFechado }: { mes: string; caixaFechado: boolean }) => {
  const { data: faturas = [], isLoading } = useFaturas(mes, "vencimento");
  const { referencia } = periodoVencimentoFaturas(mes);
  const { data: caixaReferencia } = useCaixa(referencia);
  const geracaoBloqueada = caixaFechado || caixaReferencia?.status === "fechado";
  const queryClient = useQueryClient();
  const [busca, setBusca] = useState("");
  const [pagamento, setPagamento] = useState<any>(null);
  const [boletosDe, setBoletosDe] = useState<any>(null);
  const [valorPago, setValorPago] = useState("");
  const [dataPagamento, setDataPagamento] = useState<Date | undefined>();
  const [calendarioAberto, setCalendarioAberto] = useState(false);
  const [manual, setManual] = useState<null | { empresa: string; tipo: string; valor: string; vencimento: string; descricao: string }>(null);

  const { data: empresas = [] } = useQuery({
    queryKey: ["empresas-fatura-manual"],
    queryFn: async () => {
      const { data, error } = await supabase.from("empresas").select("id, nome").eq("demo", false);
      if (error) throw error;
      return ordenarPorNome(data || [], (e: any) => e.nome);
    },
  });

  const criarManual = useMutation({
    mutationFn: async () => {
      const m = manual!;
      const valor = Number(m.valor.replace(/\./g, "").replace(",", "."));
      const { error } = await supabase.rpc("criar_fatura_manual" as any, {
        _empresa_id: m.empresa, _tipo: m.tipo, _valor: valor, _vencimento: m.vencimento, _descricao: m.descricao,
      });
      if (error) throw error;
      return m.vencimento.slice(0, 7);
    },
    onSuccess: (mesFatura: string) => {
      toast.success(mesFatura === mes ? "Fatura manual criada" : `Fatura criada em ${labelMes(mesFatura)} (mês do vencimento)`);
      setManual(null);
      invalidate();
    },
    onError: (e: any) => toast.error(e.message),
  });

  const excluir = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc("excluir_fatura" as any, { _fatura_id: id });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Fatura excluída"); invalidate(); },
    onError: (e: any) => toast.error(e.message),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["faturas"] });
    queryClient.invalidateQueries({ queryKey: ["saldo-campanha"] });
    queryClient.invalidateQueries({ queryKey: ["caixa"] });
    queryClient.invalidateQueries({ queryKey: ["empresa-faturas"] });
    queryClient.invalidateQueries({ queryKey: ["empresa-relatorio"] });
  };

  const gerar = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("gerar_faturas_mes", { _mes: referencia });
      if (error) throw error;
      return data;
    },
    onSuccess: (d: any) => {
      toast.success(`Faturas geradas: ${d?.faturas ?? 0}`);
      invalidate();
    },
    onError: (e: any) => toast.error(e.message),
  });

  const registrarPagamento = useMutation({
    mutationFn: async () => {
      const entrada = pagamentoFaturaSchema.safeParse({
        faturaId: pagamento?.id,
        valor: Number(valorPago),
        data: dataPagamento ? format(dataPagamento, "yyyy-MM-dd") : "",
      });
      if (!entrada.success) throw new Error(entrada.error.issues[0].message);
      const { error } = await supabase.rpc("registrar_pagamento_fatura", {
        _fatura_id: entrada.data.faturaId,
        _valor: entrada.data.valor,
        _data: entrada.data.data,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Pagamento registrado");
      setPagamento(null);
      setValorPago("");
      setDataPagamento(undefined);
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["movimentacoes", mes] });
      queryClient.invalidateQueries({ queryKey: ["empresas-financeiro"] });
      queryClient.invalidateQueries({ queryKey: ["bloqueios"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const filtradas = ordenarPorNome(
    filtrarFaturasPorVencimento(faturas, mes).filter((f: any) =>
      (Number(f.valor_total) > 0 || Number(f.valor_pago) > 0) &&
      (f.empresas?.nome ?? "").toLowerCase().includes(busca.toLowerCase()),
    ),
    (f: any) => f.empresas?.nome,
  );

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base">Faturas de {labelMes(mes)}</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setManual({ empresa: "", tipo: "mensalidade", valor: "", vencimento: "", descricao: "" })}>
              <Plus className="h-4 w-4 mr-2" /> Fatura manual
            </Button>
            <Button size="sm" onClick={() => gerar.mutate()} disabled={gerar.isPending || geracaoBloqueada}>
              {gerar.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Gerar / atualizar faturas
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                exportarCSV(
                  `faturas-${mes}`,
                  filtradas.map((f: any) => ({
                    empresa: f.empresas?.nome,
                    tipo: nomesTipoFatura[tipoFatura(f)],
                    mes: f.mes,
                    total: f.valor_total,
                    pago: f.valor_pago,
                    ultimo_pagamento: f.pago_em ?? "",
                    vencimento_mensalidade: f.vencimento_mensalidade ?? f.vencimento,
                    vencimento_pontos: f.vencimento,
                    vencimento_extras: f.vencimento_extras ?? f.vencimento,
                    status: f.status,
                  })),
                )
              }
            >
              <Download className="h-4 w-4 mr-2" /> CSV
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Faturas com vencimento em {labelMes(mes)}. A geração automática usa as vendas de {labelMes(referencia)}; as datas e os valores existentes não são alterados pela seleção do mês.</p>
        <p className="text-xs text-muted-foreground">Mensalidade, pontos e extras têm controle separado. Faturas antigas com recebimento ou de caixa fechado preservam o histórico conjunto. Valores editados não são sobrescritos ao atualizar.</p>
        {geracaoBloqueada && (
          <p className="text-xs text-muted-foreground">Caixa do mês selecionado ou da referência está fechado — reabra para gerar faturas novamente.</p>
        )}
        <Input placeholder="Buscar empresa..." value={busca} onChange={(e) => setBusca(e.target.value)} className="max-w-xs" />
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Empresa</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Pago</TableHead>
              <TableHead>Último pagamento</TableHead>
              <TableHead className="text-right">Saldo</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && <TableRow><TableCell colSpan={9} className="py-8 text-center text-muted-foreground">Carregando...</TableCell></TableRow>}
            {!isLoading && filtradas.length === 0 && (
              <TableRow><TableCell colSpan={9} className="py-8 text-center text-muted-foreground">Nenhuma fatura. Clique em "Gerar / atualizar faturas".</TableCell></TableRow>
            )}
            {filtradas.map((f: any) => (
              <TableRow key={f.id}>
                <TableCell className="font-medium">
                  {f.empresas?.nome}
                  {f.manual && (
                    <Badge variant="outline" className="ml-2">
                      Manual · {f.tipo_manual === "pontos" ? "Pontos" : f.tipo_manual === "mensalidade" ? "Mensalidade" : "Outros"}
                    </Badge>
                  )}
                </TableCell>
                <TableCell><Badge variant="outline">{nomesTipoFatura[tipoFatura(f)]}</Badge></TableCell>
                <TableCell className="text-right">{formatBRL(Number(f.valor_total))}</TableCell>
                <TableCell className="text-right">{formatBRL(Number(f.valor_pago))}</TableCell>
                <TableCell className="whitespace-nowrap">{dataBR(f.pago_em)}</TableCell>
                <TableCell className="text-right">{formatBRL(Number(f.valor_total) - Number(f.valor_pago))}</TableCell>
                <TableCell className="whitespace-nowrap">{tipoFatura(f) === "conjunta" ? <>
                  {Number(f.valor_mensalidade) > 0 && <div>Mensalidade: {dataBR(f.vencimento_mensalidade ?? f.vencimento)}</div>}
                  {Number(f.valor_pontos_mes) > 0 && <div>Pontos: {dataBR(f.vencimento)}</div>}
                  {Number(f.valor_extras) > 0 && <div>Extras: {dataBR(f.vencimento_extras ?? f.vencimento)}</div>}
                </> : dataBR(f.vencimento)}</TableCell>
                <TableCell><Badge variant="outline" className={statusBadge(f.status)}>{f.status}</Badge></TableCell>
                <TableCell className="text-right space-x-2 whitespace-nowrap">
                  <Button size="sm" variant="secondary" onClick={() => setBoletosDe(f)}>Boletos</Button>
                  <Button size="sm" variant="outline" onClick={() => setBoletosDe(f)}>Editar valor</Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={f.status === "paga"}
                    onClick={() => {
                      setPagamento(f);
                      setDataPagamento(new Date());
                      setCalendarioAberto(false);
                      setValorPago(String(Number(f.valor_total) - Number(f.valor_pago)));
                    }}
                  >
                    Registrar pagamento
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={caixaFechado || Number(f.valor_pago) > 0 || excluir.isPending}
                    onClick={() => {
                      if (confirm(`Excluir a fatura de ${f.empresas?.nome}? Esta ação não pode ser desfeita.`)) excluir.mutate(f.id);
                    }}
                  >
                    Excluir
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={!!manual} onOpenChange={(o) => !o && setManual(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Gerar fatura manual</DialogTitle></DialogHeader>
          {manual && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Empresa</Label>
                <Select value={manual.empresa} onValueChange={(v) => setManual({ ...manual, empresa: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione a empresa" /></SelectTrigger>
                  <SelectContent>
                    {empresas.map((e: any) => <SelectItem key={e.id} value={e.id}>{e.nome}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tipo de fatura</Label>
                <Select value={manual.tipo} onValueChange={(v) => setManual({ ...manual, tipo: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pontos">Pontos</SelectItem>
                    <SelectItem value="mensalidade">Mensalidade</SelectItem>
                    <SelectItem value="extras">Outros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Valor (R$)</Label>
                  <Input inputMode="decimal" placeholder="0,00" value={manual.valor} onChange={(e) => setManual({ ...manual, valor: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Vencimento</Label>
                  <Input type="date" value={manual.vencimento} onChange={(e) => setManual({ ...manual, vencimento: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Descrição (opcional)</Label>
                <Input maxLength={500} value={manual.descricao} onChange={(e) => setManual({ ...manual, descricao: e.target.value })} />
              </div>
              <p className="text-xs text-muted-foreground">Nesta lista, a fatura aparece no mês do vencimento, mesmo se já estiver vencida. A competência de registro no caixa permanece inalterada. Depois, emita o boleto em "Boletos".</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setManual(null)}>Cancelar</Button>
            <Button
              disabled={criarManual.isPending || !manual?.empresa || !manual?.vencimento || !(Number(manual?.valor.replace(/\./g, "").replace(",", ".")) > 0)}
              onClick={() => criarManual.mutate()}
            >
              {criarManual.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Gerar fatura
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BoletosFatura fatura={boletosDe} onClose={() => setBoletosDe(null)} />
      <Dialog open={!!pagamento} onOpenChange={(o) => !o && setPagamento(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Registrar pagamento — {pagamento?.empresas?.nome}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Saldo devedor: {formatBRL(Number(pagamento?.valor_total ?? 0) - Number(pagamento?.valor_pago ?? 0))}
            </p>
            <div className="space-y-2">
              <Label htmlFor="valor-recebido">Valor recebido</Label>
              <Input id="valor-recebido" type="number" min="0.01" step="0.01" value={valorPago} onChange={(e) => setValorPago(e.target.value)} />
              <p className="text-xs text-muted-foreground">Pode incluir juros e superar o saldo devedor. O valor recebido será registrado integralmente.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="data-pagamento">Data do pagamento</Label>
              <Popover open={calendarioAberto} onOpenChange={setCalendarioAberto}>
                <PopoverTrigger asChild>
                  <Button id="data-pagamento" aria-label="Data do pagamento" variant="outline" className="w-full justify-start font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dataPagamento ? format(dataPagamento, "dd/MM/yyyy") : "Selecione a data"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0 pointer-events-auto">
                  <Calendar mode="single" locale={ptBR} selected={dataPagamento} defaultMonth={dataPagamento}
                    onSelect={(data) => { setDataPagamento(data); setCalendarioAberto(false); }}
                    initialFocus className="pointer-events-auto" />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">Informe quando o pagamento foi recebido. A tabela mostra a data do último pagamento registrado, inclusive parcial.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPagamento(null)}>Cancelar</Button>
            <Button
              disabled={registrarPagamento.isPending || !pagamentoFaturaSchema.safeParse({
                faturaId: pagamento?.id, valor: Number(valorPago), data: dataPagamento ? format(dataPagamento, "yyyy-MM-dd") : "",
              }).success}
              onClick={() => registrarPagamento.mutate()}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default FinanceiroFaturas;
