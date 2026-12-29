# Continuidade do SOaprender

**Entrada institucional:** [Direção Executiva — contexto e protocolo de continuidade](DIRECAO_EXECUTIVA.md). Consulte o estado remoto e os registros mais recentes antes de retomar missões históricas.

## Checkpoint vigente · 19/12/2026 (confirmado em 28/12)

- RC1 integrado pelo [PR #31](https://github.com/ude-ctrl/soaprender/pull/31), main `8aab76d40fde2b6f3b02bf6d287216baf6917d05`; [workflow manual de publicação](https://github.com/ude-ctrl/soaprender/actions/runs/50522463683) concluído com verify e deploy. Os registros históricos de experimentação abaixo não representam mais o estado publicado.
- Geografia permanece na [raiz](https://ude-ctrl.github.io/soaprender/); [portal](https://ude-ctrl.github.io/soaprender/cursos/) e [EE-Pedagogia](https://ude-ctrl.github.io/soaprender/ee-pedagogia/) foram integrados. 45 + 40 unidades, 2.535 itens canônicos, 2.513 elegíveis (1.643 GEO e 870 PED). CA-003 integrada: 78 correções/140 campos, 22 realocações administrativas, 51 condicionadas fora; [evidências](ca003/README.md).
- CA: **não reiniciar auditorias concluídas**. O [relatório integrado v0.1](auditoria/v0.1/RELATORIO_INTEGRADO_2026-12-01.md) registra triagem das 342 questões GEO/GHM, 49 com leitura integral documentada naquele checkpoint, 132 desdobramentos curriculares e 13 julgamentos dirigidos de cobertura. Esses números são históricos, não uma estimativa do saldo atual da CA-003. Os lotes CA v0.2 e CA-003 acrescentaram correções e testes de integridade; não equivalem a homologação integral nem invalidam o que já foi verificado. Consolidar por ID os registros posteriores antes de encaminhar lacunas reais (fonte primária do edital/retificações, evidências de transferência e referências específicas).
- DE: preservar a direção visual homologada. EI: CI remoto de integração e publicação aprovado; continuar regressões, integridade e desempenho. PR #27 continua em rascunho; não incorporar seu anexo sem validação e autorização.
- Publicação futura continua condicionada a autorização explícita e SHA aprovado.

## Geografia · encerramento do ciclo DE v1.4

O proprietário homologou o DE v1.4 e autorizou sua publicação. O PR #26 foi integrado à `main`. O SOaprender Geografia entra em manutenção com a versão `stable-de-v1.4`. [Abrir a produção](https://ude-ctrl.github.io/soaprender/) · [Checkpoint e restauração](experimento-de-v1.4/README.md)

## Missão 003 — Editorial Tecnológico Premium

- Home com missão recomendada pelo peso do edital, última prática ou fila de revisão. Trilha, revisões, desempenho, edital e ajustes seguem a mesma identidade clara e escura.
- Leitor com sumário navegável, ferramentas recolhíveis, tamanho de texto e imersão por ícone e Escape. Diagramas SVG contextualizam espaço geográfico e escalas cartográficas.
- Questões FCC com eliminação reversível e feedback após confirmação. Flashcards com resposta oculta e intervalos calculados pelo motor de revisão após a revelação.
- Preservados o bundle original, as 45 unidades, as 225 questões, os 270 flashcards, os estados editoriais, os motores e o formato de progresso. A acurácia exibe a última resposta de cada questão a partir de cinco questões distintas.
- TypeScript, cinco testes e build passaram. O Chromium validou fluxos de estudo, backup e restauração, tema, leiaute e leitura imersiva em desktop e celular. As imagens aprovadas não estavam acessíveis para comparação direta. A implementação segue o DESIGN.md.

A auditoria científica do acervo segue pendente. Sincronização entre dispositivos, correção de redação, áudio e análises avançadas continuam fora desta entrega.

## Missão 004 — Fidelidade aos protótipos

- As cinco referências em [docs/](README.md) orientaram as proporções da home, a navegação contextual, a leitura em colunas, os cards de questões e flashcards e a ornamentação SVG.
- Home com trilha navegável, cartões das seis disciplinas, busca de unidades e distribuição responsiva de desempenho, revisões e cobertura. O leitor inclui o diagrama de camadas de SIG e um cartão de recuperação sob demanda.
- A comparação lado a lado em 1672 × 941 orientou o ajuste de altura do card de missão, o alinhamento dos cartões de disciplinas e o posicionamento do feedback FCC. As telas usam conteúdo, cobertura e intervalos reais. A resposta do flashcard e o feedback das questões aparecem após as respectivas ações.
- Bundle, identificadores, estados editoriais, motores e formato de progresso preservados.

## Missão 006 — Estabilidade e confiabilidade pedagógica

- Preferências e histórico são gravados separadamente em transações do IndexedDB. A migração lê o progresso local v1 e o backup continua no formato JSON v1.
- Questões e flashcards retomam posições independentes por aba. Seleção, eliminação, revelação e resposta confirmada são recuperadas após recarga.
- Revisão semântica dos nove itens sinalizados na auditoria. Em `CG-POR-06-Q005`, o enunciado agora exige o mesmo sentido e a mesma regência. Em `RED-FCC-04-Q001`, a questão foi formulada a partir da norma-padrão sem depender de um item de edital pendente de verificação.
- **Edital pendente de fonte primária.** Consultas ao portal da FCC, à SEAD-MA, à SEDUC-MA e ao Diário Oficial retornaram bloqueio HTTP 403 na saída de rede. O PDF oficial e as retificações seguem sem confirmação. O próprio acervo informa DOE de 12/11/2026 e assinatura/publicação em 17/11/2026. Identificação, datas e pesos aguardam conferência. A interface indica a pendência e rotula o link como portal da FCC.


## Geografia do Brasil — lote 1

- Ampliação de CE-GEO-12 e CE-GEO-13, preservando IDs, gabaritos e estados editoriais. Ver [registro do lote](INTEGRACAO_GEOGRAFIA_BRASIL_LOTE1.md).
- Página 76 da cópia do edital conferida; portal oficial da FCC indica publicação de 17/11/2026. Não havia retificações listadas no portal consultado; PDF direto inacessível, conferência geral segue pendente.


## Geografia do Maranhão — conhecimentos específicos

- CE-GEO-14 ampliada em oito missões, 13 questões, 20 flashcards e dois diagramas; mantido estado em_auditoria. [Registro e fontes](INTEGRACAO_MARANHAO_ESPECIFICA.md). Próximo lote: CG-GHM-01–04, evitando repetição rasa.


## Geografia do Maranhão — conhecimentos gerais

- CG-GHM-01 a 04 ampliadas em 24 missões, 52 questões e 80 flashcards; mantido em_auditoria. [Registro do lote](INTEGRACAO_MARANHAO_GERAIS.md). Próximo lote: História e cultura do Maranhão (CG-GHM-05 a 08).


## Pensamento geográfico e metodologia

- CE-GEO-01 e CE-GEO-15 ampliadas em oito missões por unidade, 26 questões e 40 flashcards no conjunto. Expansão editorial das 15 unidades específicas concluída, sem certificação científica. [Registro](INTEGRACAO_PENSAMENTO_METODOLOGIA.md). Próximo lote: CG-GHM-05 a 08.


## História e Cultura do Maranhão

- CG-GHM-05 a 08 ampliadas em 24 missões, 52 questões e 80 flashcards. Expansão editorial das oito unidades de História e Geografia do Maranhão concluída; auditoria e atualidades específicas de 2026 pendentes. [Registro](INTEGRACAO_HISTORIA_CULTURA_MARANHAO.md). Próximo lote: Língua Portuguesa.


## Língua Portuguesa

- CG-POR-01 a 08 ampliadas em 48 missões, 104 questões e 160 flashcards. Correções de norma, escopo de redação oficial e ambiguidades em itens legados. [Registro](INTEGRACAO_PORTUGUES.md). Mantido em_auditoria. Próximo lote: Raciocínio Lógico-Matemático.


## Raciocínio Lógico-Matemático

- CG-RLM-01 a 05 ampliadas em 30 missões, 65 questões e 100 flashcards; cinco diagramas. [Registro](INTEGRACAO_RACIOCINIO_LOGICO.md). Mantido em_auditoria. Próximo lote: Informática.


## Informática

- CG-INF-01 a 05 ampliadas em 30 missões, 65 questões e 100 flashcards. Atualização LGPD (Lei 15.352/2026) e escopo de governo digital. [Registro](INTEGRACAO_INFORMATICA.md). Mantido em_auditoria. Próximo lote: Redação FCC.


## Redação FCC e fechamento editorial

- RED-FCC-01 a 04 ampliadas em 26 missões, 52 questões e 80 flashcards, propostas e oficinas de escrita. Conferência visual do capítulo 10, p. 31–33 da cópia do edital. [Registro](INTEGRACAO_REDACAO_FCC.md).
- 45/45 unidades aprofundadas; 628 questões e 1.027 flashcards. Todos os lotes implementados, sem declarar auditoria científica concluída. Próxima etapa: auditoria independente integral e verificação de publicação.


## Auditoria v0.1 — 01/12/2026

- [Relatório e pacotes de evidências](auditoria/v0.1/README.md) preservados no repositório, com checksums SHA-256.
- Diagnóstico parcial: alcance, limitações e pendências CA/DE/EI registrados no relatório integrado. Não constitui homologação integral.
- Esta entrega documental não implementa as correções propostas no aplicativo. Retomar pela fila consolidada, evitando repetir verificações concluídas.

## Missão 007 — avaliação experimental DE v1.4

O PR #25 integrou as correções CA v0.2 à base publicada `e280bb8`. A homologação científica permanece com o CA. O refinamento DE v1.4 está em avaliação na branch experimental. O relatório reúne o build navegável, os testes, as evidências visuais e o ensaio de restauração. [Abrir entrega da Missão 007](experimento-de-v1.4/README.md)

## EE-PEDAGOGIA — EI-EE-PED-001 v0.2 (branch experimental)

Implementação experimental aprovada pela Direção, isolada de Geografia e sem autorização de merge/deploy. [Checkpoint técnico e execução local](ei-ee-ped-001/README.md). Acervo CA L08: 40 unidades, 880 itens. Homologação funcional e verificações de compatibilidade/acessibilidade remanescentes não equivalem a publicação.

## EI-EE-PED-001 — padronização experimental (19/12/2026)

Geografia estável como referência de interface; Pedagogia compartilha componentes, preserva acervo/cores/dados e V/F independente. [Checkpoint e reversão](ei-ee-ped-001/Padronizacao_2026-12-19.md). Homologação do proprietário pendente; nenhuma integração autorizada.

## CA-003 v1.0 · 19/12/2026 · somente experiment/ei-ee-ped-001
[Implementação e reversão](ca003/README.md): 78 correções / 140 campos + 22 realocações prospectivas. 51 propostas condicionadas fora. Preview privado inclui os dois cursos; aprovação visual anterior mantida. Aguarda aceite de conteúdo e homologação do proprietário. Sem integração em main.

## Candidato GitHub Pages · 19/12/2026 · EI
Preparação sobre 263a93f9d7b81b51e2eaf4d35633b8ba9ebf22c9. Geografia na raiz original, portal em cursos/ e EE-Pedagogia em ee-pedagogia/. O build integrado é dist/; dist-pedagogy/ continua exclusivo da homologação, com ordem de entrada e origem diferentes. npm run test:pages verifica o artefato integrado. Neste candidato, publicação exige workflow manual com SHA da main autorizado. Não executar merge ou publicação sem autorização expressa do proprietário. Base de reversão: 4ad3ffc31d645e9fc85c89888e78c8a7c57505d9.
