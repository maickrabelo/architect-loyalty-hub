# Corrigir datas de 7 lançamentos da Carré

Os 7 lançamentos foram registrados em 03/11/2026. Vou mudar só a data de venda para outubro/2026. Valores e pontos continuam os mesmos.

| Profissional | Valor | Pontos | Data atual | Nova data |
|---|---|---|---|---|
| Lorena Moreira Fiuza | R$ 68.000,00 | 68 | 03/11 | 07/10 |
| Marcelo Zago | R$ 4.000,00 | 4 | 03/11 | 09/10 |
| Carolina Rodrigues da Cunha | R$ 2.000,00 | 2 | 03/11 | 13/10 |
| Carolina Rodrigues da Cunha | R$ 8.500,00 | 8 | 03/11 | 14/10 |
| Lorena Moreira Fiuza | R$ 103.000,00 | 103 | 03/11 | 15/10 |
| Ágape Arquitetura | R$ 39.616,00 | 39 | 03/11 | 16/10 |
| Ágape Arquitetura | R$ 13.204,00 | 13 | 03/11 | 20/10 |

## Efeitos
- Os pontos totais da campanha 2026 e o ranking não mudam.
- Os relatórios mensais passam a contar esses 268 pontos em outubro, e não mais em novembro.
- As faturas não serão recalculadas automaticamente. Se a fatura de pontos de outubro da Carré precisar desse ajuste, isso será feito à parte.

## Detalhes técnicos
Atualizar `vendas.data_venda` pelos 7 IDs exatos e depois conferir o resultado no banco.
