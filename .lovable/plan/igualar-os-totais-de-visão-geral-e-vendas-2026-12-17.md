# Igualar os totais de Visão Geral e Vendas

## O que foi encontrado

Conferi as duas telas e os lançamentos reais de 01/01/2026 até hoje (1.488 vendas, nenhuma anterior a 2026).

A diferença inteira vem da **LOJA TESTE (FICTÍCIA)**:

| | Valor vendido | Pontos |
|---|---|---|
| Visão Geral (sem a loja de teste) | R$ 39.837.412,59 | 39.777 |
| Vendas (com a loja de teste) | R$ 40.460.663,99 | 40.400 |
| Loja de teste (8 vendas) | R$ 623.251,40 | 623 |

- **Visão Geral** desconsidera a loja de teste, como os demais relatórios do gestor e do financeiro.
- **Vendas** lista todos os lançamentos, inclusive os 8 da loja de teste. Não há outro filtro diferente entre as duas telas.
- A diferença informada (R$ 623.250,99) fica R$ 0,41 abaixo do valor da loja de teste porque a Visão Geral arredonda o total para reais inteiros: mostra R$ 39.837.413 em vez de R$ 39.837.412,59.
- Nos pontos, as duas telas usam a mesma regra (total vendido de cada profissional ÷ R$ 1.000). A diferença de 623 pontos também é só da loja de teste.

Nenhuma venda real está faltando ou duplicada.

## O que será ajustado

1. **Tela Vendas do gestor e do financeiro:** deixar de contar a loja de teste no valor total, nos pontos gerados, na lista, na composição por profissional e no arquivo exportado. A loja de teste também sai do filtro de empresas dessas telas.
2. **Tela Vendas da própria loja:** continua igual, mostrando só as vendas da loja que está logada (a loja de teste continua vendo as suas).
3. **Visão Geral:** mostrar o "Total vendido" com centavos, para bater exatamente com a tela Vendas.
4. **Conferência:** abrir as duas telas como gestor e confirmar R$ 39.837.412,59 e 39.777 pontos em ambas.

## Observação sobre os pontos por venda

Na tela Vendas, a coluna "Pontos" de cada linha mostra os pontos inteiros daquela venda sozinha. Somando essa coluna dá 39.237, menos que os 39.777 do total, porque o total soma primeiro os valores de cada profissional e só depois converte em pontos. Isso segue a regra definida e não será alterado neste ajuste.

## Detalhes técnicos

- `src/components/VendasDetalhe.tsx`: quando não recebe `empresaId`, buscar `empresas!inner(nome, demo)` com `.eq("empresas.demo", false)` e filtrar a lista de empresas do seletor por `demo = false`. Com `empresaId`, manter a consulta atual.
- Extrair a totalização (valor total e pontos por profissional) para uma função em `src/lib` e cobrir com um teste: vendas de loja demo não entram no total do gestor.
- `src/components/dashboard/AdminOverview.tsx`: KPI "Total vendido" com duas casas decimais (os demais valores do painel ficam como estão).
- Sem alteração no banco: `get_admin_overview` já exclui lojas demo.

## Ideias opcionais

- A Visão Geral não tem filtro de período; hoje isso não causa diferença porque todas as vendas são de 2026. Quando houver vendas de 2027, vale limitar a Visão Geral ao ano da campanha.
