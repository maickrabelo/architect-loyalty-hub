# Pontuação pelo total de vendas e cobrança sobre o valor lançado

## O que muda para o usuário

1. **Pontos do profissional** = total de vendas da campanha ÷ R$ 1.000, arredondado para baixo só uma vez, no total.
   Exemplo: Lorena, R$ 5.004.168,80 → **5.004 pontos** (hoje aparece 4.972 porque cada venda é arredondada separadamente).
   Obs.: pelo exemplo, ela teria 5.004 pontos, e não 5.000. Arredondamos para baixo apenas no total.
2. **Fatura mensal de pontos do lojista** = valor lançado no mês × R$ 10 ÷ 1.000 × 50%, sem arredondar por venda.
   Exemplo: R$ 152.320,00 → R$ 761,60.
3. **Acerto no fim da campanha**, por profissional:
   - Custo total = pontos finais × R$ 10. Lorena: 5.005 pts → R$ 50.050 (com o valor exato de R$ 5.005.000, dá 5.005 pontos).
   - Já pago = soma dos 50% mensais de todas as lojas (R$ 25.025).
   - Saldo = custo − já pago, dividido entre as lojas pela participação no valor vendido (A 39,96%, B 35,96%, C 24,08%).
   - Esse acerto aparece no relatório de rateio do gestor e do financeiro. A tela de financeiro dos lojistas continua oculta.

## Passos

1. Conferir nos dados quantos profissionais ganham pontos com a mudança (Lorena: 4.972 → 5.004), antes de alterar qualquer coisa.
2. Banco de dados: rankings, visão geral, níveis, Últimos Upgrades e avisos de upgrade por e-mail passam a calcular pontos com `floor(sum(valor_venda)/1000)` por profissional. A coluna de pontos por venda deixa de ser somada.
3. `gerar_faturas_mes`: `valor_pontos_mes = round(sum(valor_venda)/1000 × valor_ponto × percentual/100, 2)`. A quantidade de pontos exibida na fatura passa a ser o valor ÷ 1.000, com decimais.
4. `get_rateio_premiacao_empresa`: refazer com a regra do item 3 (custo pelos pontos finais, saldo dividido pela participação em valor).
5. Telas (painel do profissional, lojista, gestor, gráficos, extrato, detalhe de vendas): somar o valor e só depois converter em pontos, usando uma função compartilhada `pontosDoTotal()` em `src/lib`.
6. Testes: Lorena (5.004.168,80 → 5.004), fatura (152.320 → 761,60) e rateio (exemplo A/B/C → 24.975 dividido em 39,96/35,96/24,08%).

## Pontos de atenção

- Faturas que já existem **não** são recalculadas automaticamente. Quem quiser pode usar "Gerar / atualizar faturas" mês a mês, mas em novembro isso recria a cobrança de pontos que foi retirada.
- Profissionais podem subir de nível com os pontos recuperados. Nesse caso, os lojistas recebem o e-mail de upgrade.
