# EI-EE-PED-001 — padronização institucional · 19/12/2026

## Contrato e referência
Ordem posterior à homologação inicial: Geografia publicada é a referência definitiva de estrutura, tipografia, navegação e interações. Pedagogia conserva identidade azul-petróleo, figuras e acervo. Base estável main 4ad3ffc31d645e9fc85c89888e78c8a7c57505d9; experimento anterior 1d01828f43970a9a3402586406fd2535d240d77a. Somente branch experimental; nenhum merge ou deploy da produção.

## Implementação
- Componentes compartilhados para home, trilha, pesquisa, leitura, síntese, sumário, Foco Total, personalização, questões, flashcards e revisão. Contexto de interface fornece catálogo/indicadores de cada curso. Sem alteração de regras pedagógicas.
- Adaptador de sessão Pedagogia mantém IDs, rascunho por aba, submissão, histórico, quatro avaliações e recuperação. V/F permanece separado, manual, sem XP/agenda automática. Recuperação de erros de questão/cartão agrupada por modalidade (até 15 itens), sem misturar V/F.
- Entrada, roteamento e persistência independentes; build Pedagogia não carrega o bundle Geo nem abre seu IndexedDB. Preferências visuais novas em chave exclusiva, com leitura das anteriores; backup de histórico e reset por escopo permanecem compatíveis. Portal remete Geografia ao endereço estável (outra aba).
- Apenas tokens de cor/ornamentação de Pedagogia e adaptações específicas. Correções de contraste pontual no selo de flashcard Padrão e controle de reset estreito.
- Bundle CA L08 intocado: SHA-256 0fdb01f6624c5355b175826c29ce8059163cd671ad87d5801b12459818ccbd5c (40 unidades, 880 itens: 300 questões, 380 flashcards, 200 V/F). 16 SVGs preservados, 14 vinculados. Geografia: 45 unidades, 628 questões, 1.027 flashcards. Sem intervenção CA-003, candidatos fora.
- Sem alterações em state.ts, useStudy.ts, núcleo pedagógico, dados, schema, media e CI relativamente ao experimento anterior. Componentes comuns foram modificados somente na branch isolada; regressão de Geo testada.

## Evidência
- TypeScript, Vitest 47/47 (13 arquivos), builds Geo e Pedagogia; Chromium Geo 24/24 e Pedagogia 6/6. Testes usam dados sintéticos, incluindo backup/restauração, isolamento de armazenamento, falha de gravação, retomada, V/F sem XP, quatro avaliações, busca, Foco, 14 figuras, responsividade 320/375/768/1024/1440.
- 120 capturas / 60 pares reais Chromium: baseline Geo estável x Ped experimental, 1440×900 e 375×812, Padrão/Escuro/Conforto, 10 vistas: ajustes, home, trilha, leitura, sumário, foco, questão, feedback, flashcard, resposta. 60/60 pares coincidem nas métricas computadas selecionadas (família/tamanho/altura de linha, raios, padding, display e preferências padrão); conteúdo e cor diferem por curso, como solicitado. Zero transbordamento horizontal de documento ou erros capturados. Análise axe-core de cinco vistas Ped por tema e dispositivo (30 execuções finais), sem violações detectadas nas regras verificadas; duas ocorrências de contraste do selo de flashcard Padrão corrigidas e retestadas. Não equivale a certificação WCAG integral.
- Não foram repetidas auditorias científicas. Não houve teste em aparelho físico, Safari/WebKit, leitor de tela humano ou zoom nativo nesta intervenção. Homologação visual do proprietário necessária. Build Ped tem aviso de chunk grande; otimização além do necessário fica fora do escopo.

## Reversão
Sem publicação definitiva. Se necessário, reverta o commit de padronização na branch experimental (não force push), faça build do estado anterior e restaure a versão anterior no mesmo ambiente de homologação privado. O histórico da origem de homologação continua no formato existente; o proprietário pode exportar backup antes de intervenção. Não limpar dados de Geografia, alterar main, endereço ou audiência. Antes de integração/publicação futura, solicitar homologação expressa da Direção.
