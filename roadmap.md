# Roadmap

- [x] Alternar Minha loja / Grupo Conexão na visão geral e no ranking do lojista, com dados reais e exportação correspondente; validado com login lojista, CSV e tela de celular.

- [x] Colocar listas e relatórios de empresas em ordem alfabética: faturas, resumo mensal, lançamento de pontos, cobranças extras, situação das empresas, cadastro do gestor, empresas parceiras do profissional e extrato pessoal.

- [x] Adicionar PDF comparativo no gestor com os 12 meses, variações entre campanhas e entre meses do mesmo ano; downloads autenticados 2024/2025 e 2024/2026, testes e todas as páginas revisados.

- [x] Importar 24 meses, indicadores, curvas ABC e os 35 profissionais históricos do PDF; totais e divergências preservados, vendas/pontos atuais inalterados.
- [x] Disponibilizar comparação mensal por campanha no gestor e financeiro; validar com login financeiro, download CSV e celular, sem misturar anos; remover o relatório legado que rotulava agregados atuais como 2025.

- [x] Disponibilizar e validar consulta de pontos por empresa e mês no financeiro, igual ao gestor; conferido com a conta financeira e vendas reais de outubro e novembro.

- [x] Adicionar e validar geração de PDF financeiro com valores atuais no clique, por mês selecionado, sem fechar o caixa.

- [x] Corrigir a formatação da exportação do ranking dos lojistas; download real validado com 257 registros, cinco colunas e acentos preservados, sem transbordamento no celular.

- [x] Exportar os contatos e endereços de todos os profissionais na área do gestor e dos lojistas; downloads reais validados com 257 registros em ambos os painéis.

- [x] Avisar todos os lojistas por e-mail a cada novo upgrade, sem reenviar conquistas anteriores; validar limites e destinatários sem deixar vendas fictícias.

- [x] Manter stories com duração padrão de 5 segundos.
- [x] Adicionar botão de ação opcional aos stories.
- [x] Renomear a área para Stories Conexão.
- [x] Criar banners responsivos gerenciados somente pelo gestor.
- [x] Validar compilação, permissões e visual em desktop/mobile.
- [x] Informar tamanhos recomendados para banners desktop e celular.
- [x] Otimizar imagens dos stories antes do envio.
- [x] Iniciar os 5 segundos somente após a mídia carregar completamente.
- [x] Exibir upgrades gerais para todos os lojistas.
- [x] Adicionar acesso à lista completa de aniversariantes no painel lojista.
- [x] Dividir o painel lojista em menus.
- [x] Bloco "Lançar Venda" fixo entre o nome da empresa e o menu (fora das abas).
- [x] Publicar o banner do Japão na página inicial.
- [x] Criar gestão de banners da página inicial com envio, ordem, ativação e remoção.
- [x] Validar página pública e gestão autenticada dos banners.

- [x] Investigar France Helen: perfil original com 99 pontos e duplicado criado pela rotina; planilhas e lançamentos preservados confirmam 714 pontos antes da execução.
- [x] Investigar Glendha Luz: perfil original caiu para 244 pontos e duplicado ficou com parte das vendas; dados originais confirmam 474 pontos antes da execução.
- [x] Rastrear a origem: execução da rotina antiga às 17h55 gerou 3.276 vendas, 113 perfis e quatro empresas duplicadas, substituiu vendas de 12 empresas e disparou 640 avisos já enviados.
- [x] Desativar no painel e no servidor a rotina antiga; botão removido, compilação validada e servidor retornando bloqueio HTTP 410.
- [x] Unificar os dois cadastros da Glendha Luz no perfil original: seis vendas detalhadas restauradas, 27 resumos repetidos removidos e conta duplicada excluída; total validado em R$ 474.496,39 e 474 pontos, sem novos avisos pendentes.
- [x] Auditar todos os profissionais com cadastros homônimos: restam 111 duplicidades confirmadas da mesma execução, todas sem acesso ao perfil duplicado; fluxos de cadastro e sincronização revisados.
- [x] Unificar France Helen: 20 vendas detalhadas restauradas e sete preservadas; 27 vendas, R$ 714.058,23 e 714 pontos no acesso original, validados no painel, extrato e leituras autenticadas do ranking/lista; 63 resumos indevidos removidos, perfil duplicado arquivado e avisos enviados/faturas/saldos intactos; 11 testes passaram.
- [ ] Restaurar as vendas reais e remover os registros da execução indevida; depende da planilha geral atualizada para não perder lançamentos posteriores às cargas originais.

- [x] Liberar a Casa Decor sem baixa de faturas: exceção registrada, testes de repetição e revogação manual passaram; liberação persistiu após recarregar o financeiro com conta de teste.

- [x] Solicitar data no registro de pagamento: janela e tabela verificadas no navegador com pagamento simulado; testes transacionais de data, pagamento parcial e quitação passaram sem deixar lançamentos reais; compilação OK.

- [x] Separar cobranças automáticas de mensalidade, pontos e extras; preservar recebimentos, boletos e alterações individuais; geração, edição, juros e histórico validados com testes transacionais e conta temporária no navegador.
