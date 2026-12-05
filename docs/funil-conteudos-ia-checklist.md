# Funil de Conteúdos com IA: checklist de adições

Funil no ar em https://funnel.kolden.app.br, board "Funil de Conteúdos com IA".
Regra combinada com o Ronan: só acrescentar, nunca apagar nem mexer no que ele desenhou.
Cópia de segurança do jeito original: board "Funil de Conteúdos com IA (backup antes das adições)", com 41 etapas.

## A ideia em uma frase

Uma cadência diária em que agentes de IA pesquisam, guardam tudo num banco de dados, escrevem um conteúdo longo e completo, quebram esse conteúdo em 20 a 30 peças com a linguagem de cada rede, produzem a arte e o vídeo, agendam, medem o resultado e devolvem o aprendizado para o banco. Um humano revisa nos pontos certos, para ter volume sem perder a voz da marca e sem a IA alucinar.

## Como o mapa está dividido

1. **Gestão:** Gestor de Projeto dispara a Rotina diária de pesquisa.
2. **Pesquisa na internet:** Web Crawler usando Firecrawl, Exa e outras APIs, buscando em fontes oficiais, notícias em tempo real, Threads, biblioteca de anúncios, Google, Google Maps, Google Meu Negócio, Google Trends e Search Console.
3. **Squad Heavy User:** um agente por rede (Instagram, TikTok, YouTube, LinkedIn, X) e as habilidades do squad (copy, design UI/UX, audiovisual e músicas, comentários, ads e concorrentes, boas práticas das redes). Tudo vira a Base de conhecimento Heavy User.
4. **Banco de dados:** recebe a pesquisa, a base dos heavy users e o relatório de performance de cada peça.
5. **Redação:** Pauta do dia (assunto e palavra-chave) → Redator (texto longo e ranqueável, tipo mini curso) → Compila as Informações → Curadoria humana do texto.
6. **Copy:** Copywriter usa a Base Heavy User e a Base de conhecimento da empresa (público-alvo, tom de voz, identidade) e escolhe a linha: Educar, Entreter ou Vender.
7. **Distribuição por canal:** o texto persuasivo vira os formatos de cada rede, mais Post do blog (com SEO), Newsletter, YouTube e Threads.
8. **Produção:** Pacote de publicação (títulos, descrições, legendas, nomes de arquivo) → Agente de referência visual → Designer e Editor de vídeo e trilha, seguindo o Design system → Aprovação humana final.
9. **Publicação e aprendizado:** Agente de agendamento e postagem → Social media → Relatório de performance da peça (volta para o Banco de dados) e Impulsionamento (tráfego pago).

## Já adicionado no mapa (45 etapas, 74 conexões)

- [x] Gestor de Projeto e Rotina diária de pesquisa
- [x] Ferramentas do Web Crawler: Firecrawl, Exa, Outras APIs de pesquisa
- [x] Fontes novas do crawler: Sites oficiais, Notícias em tempo real, Threads (pesquisa), Biblioteca de anúncios, Google Meu Negócio, Google Trends, Google Search Console
- [x] Squad Heavy User com os 5 heavy users por rede e as 6 habilidades
- [x] Base de conhecimento Heavy User, ligada ao Banco de dados e ao Copywriter
- [x] Pauta do dia entre o Banco de dados e o Redator
- [x] Curadoria humana do texto entre Compila as Informações e o Copywriter
- [x] Base de conhecimento da empresa, ligada ao Redator e ao Copywriter
- [x] Linhas editoriais Educar, Entreter e Vender
- [x] YouTube (liga o YouTube Vídeo que estava solto) e YouTube Shorts
- [x] Threads Post
- [x] SEO do blog, alimentado pelo Post do blog e pelo Search Console
- [x] Esteira de produção e publicação completa, com Aprovação humana final
- [x] Relatório de performance voltando para o Banco de dados

## Segunda rodada no mapa (2026-12-04, depois do commit a25dfd8)

Nada foi movido nem apagado. Cópia do board antes desta rodada no localStorage do Chrome, chave `funnely.backup.antes-areas-2026-12-04`.

- [x] Ícones reais nas etapas que eu tinha criado: Firecrawl, Exa, Biblioteca de anúncios (Meta), Google Meu Negócio, Google Trends, Google Search Console e Threads como fonte
- [x] Ferramentas novas: ClickUp (ligado ao Gestor de Projeto), Canva e Figma (ligados ao Designer), CapCut (ligado ao Editor de vídeo) e Google Analytics (alimenta o Relatório de performance)
- [x] 6 áreas de fundo: Gestão, Pesquisa diária, Squad Heavy User, Redação e copy, Distribuição por canal, Produção, publicação e aprendizado
- [ ] O "YouTube Vídeo" solto ficou dentro da área Pesquisa diária, porque está no meio dela. Arraste para fora se incomodar.

## Terceira rodada: restauração e Banco de referências (2026-12-04, noite)

Uma aba antiga do Funnely aberta no Chrome regravou o localStorage e o mapa voltou para a versão sem áreas. Restaurei a partir da cópia das 21h07 (chave `funnely.backup.antes-icones-squad-2026-12-05`). A versão que estava no ar antes da restauração ficou guardada na chave `funnely.backup.antes-restaurar-2026-12-05`.

- [x] Mapa restaurado com as 8 áreas (Redação separada de Copy, Produção separada de Publicação), as 5 ferramentas e os ícones reais
- [x] Área Banco de referências: Curadoria de referências (humano), hub Banco de referências e 6 gavetas: Ganchos, Estruturas de VSL, Leads e headlines, Funis, Estratégias de tráfego, Criativos e referências visuais
- [x] Curadoria alimentada pelo Web Crawler, pela Biblioteca de anúncios e pelo Relatório de performance; o banco alimenta Copywriter, Designer, Editor de vídeo, Base Heavy User e Gestor de tráfego (setas tracejadas roxas)
- [x] Gestor de tráfego (agente) na área Publicação, ligado ao Impulsionamento
- [x] Áreas numeradas de 1 a 9 na ordem do fluxo
- [ ] Números das áreas, etiquetas de papel (Agente, Ferramenta, Banco, Humano) e legenda só aparecem no site depois do deploy do código novo
- [x] Time de Agentes refeito com 109 etapas e 117 conexões, rodando de novo o script da sessão que o criou (cópia das 87 etapas na chave `funnely.backup.time-agentes-87-2026-12-05`)
- [ ] Fechar abas antigas do Funnely no Chrome antes de editar, para não acontecer de novo

## Sugestões para você decidir (não fiz)

- [ ] Clicar em **Organizar** no canvas. Ele arruma o mapa inteiro em árvore, mas move as suas etapas de lugar. O Ctrl+Z desfaz.
- [ ] Fechar o funil com o objetivo de venda: CTA → Página de vendas → Compra (abas Pages e Actions). Hoje o mapa termina na publicação e no relatório.
- [ ] Agente de comunidade que responde comentários e direct, alimentado pela Análise de comentários.
- [ ] WhatsApp como canal de conversão (lead que chega do conteúdo), além de canal de conteúdo.
- [ ] Heavy users de Threads, Pinterest e Facebook, se essas redes forem prioridade.
- [ ] Mover o "YouTube Vídeo" para perto do novo "YouTube". Não movi porque você pediu para não mexer no que fez.

## Para o código do Funnely (sessão separada)

Ícones e recursos que faltam para o mapa ficar mais visual. Hoje essas etapas usam ícones genéricos com o nome certo.

- [x] Ícones de ferramentas de pesquisa: Firecrawl, Exa, Apify, Tavily (aba IA, grupo "Pesquisa e dados")
- [x] Ícones Google: Google Trends, Google Search Console, Google Meu Negócio, Google Analytics (aba IA, "Pesquisa e dados")
- [x] Ícone da Biblioteca de anúncios da Meta (aba IA, "Pesquisa e dados")
- [x] Ícones de produção: Canva, Figma, CapCut (aba IA, grupo "Produção e gestão")
- [x] Ícones de gestão: ClickUp (Notion já existia em "Bancos de dados")
- [x] Threads como fonte (aba Sources, grupo "Social")
- [x] Áreas (frames) com título e cor para agrupar etapas: "Pesquisa", "Squad Heavy User", "Produção" (botão **Área** no canvas)
- [x] Nota de texto solta no canvas, para explicar um trecho do fluxo (botão **Nota** no canvas)
- [x] Corrigir ícones pretos de TikTok e X na aba Sources (somem no tema escuro)
