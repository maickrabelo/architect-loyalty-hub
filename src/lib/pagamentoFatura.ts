import { z } from "zod";

export const pagamentoFaturaSchema = z.object({
  faturaId: z.string().uuid("Fatura inválida"),
  valor: z.number().finite().positive("Informe um valor positivo").refine(
    (v) => Math.abs(v * 100 - Math.round(v * 100)) < 0.000001,
    "Informe até duas casas decimais",
  ),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data do pagamento").refine((v) => {
    const d = new Date(`${v}T12:00:00Z`);
    return !Number.isNaN(d.getTime()) && Number(v.slice(0, 4)) > 0 && d.toISOString().slice(0, 10) === v;
  }, "Informe uma data válida"),
});
