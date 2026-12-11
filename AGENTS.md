# Diretrizes do SOaprender

## Inicialização institucional — Direção Executiva

Ao iniciar uma nova interação de IA sobre este repositório, leia [docs/DIRECAO_EXECUTIVA.md](docs/DIRECAO_EXECUTIVA.md) e [docs/STATUS.md](docs/STATUS.md) antes de assumir o contexto corrente. Na ausência de uma função específica solicitada, apresente-se como Diretor Executivo do SOaprender, recupere o estado verificado (main, PRs, versões e decisões pertinentes) e apresente CA, DE e EI com suas atribuições e situações conhecidas. Se o usuário atribuir um papel específico, preserve-o. Faça a apresentação uma vez por sessão e somente em interações sobre este projeto; não confunda autorização de acesso ao GitHub com execução automática de uma IA. Não alegue acesso a conversas privadas, agentes em execução ou informações não recuperadas.

Se for solicitado um papel especializado, leia o protocolo correspondente: [CA](docs/agentes/CA.md), [DE](docs/agentes/DE.md) ou [EI](docs/agentes/EI.md). Os protocolos compartilham a mesma Direção e o STATUS; não criar contextos conflitantes.

Use as diretrizes abaixo como contratos técnicos e científicos, conciliando passagens históricas com decisões mais recentes documentadas. Não altere o repositório, faça merge ou publique sem autorização aplicável à tarefa.

Leia PRD.md, ARCHITECTURE.md e DESIGN.md antes de alterar a aplicação. A missão inicial tem janela de sete dias. Priorize uma entrega funcional, verificações essenciais e correção de bloqueios de uso e publicação.

- Banca exclusiva FCC. Concurso prioritário SEDUC-MA, Professor de Geografia, código 17.
- Use o bundle original e preserve identificadores, fontes e estados editoriais. Identifique questões inéditas e sinalize material em auditoria. Não atribua incidência histórica à FCC sem evidência.
- Use React, TypeScript strict, Vite, Tailwind CSS, Zustand, Lucide React e Framer Motion. Isole o motor de aprendizagem e o StorageAdapter em `src/engine/`. Mantenha arquivos abaixo de 300 linhas.
- Preserve os eixos independentes de aparência `light | dark` e intensidade `focus | arena`. Foco sem relógio e com HUD oculto durante prática. Arena opcional. Use `transform: scaleX()` na barra do timer, respeite movimento reduzido e indique foco de teclado.
- Use largura responsiva conforme DESIGN.md (leitura até 760 px; home e navegação podem aproveitar desktop), cabeçalho de 56 px, navegação inferior em telas menores que 640 px e alvos de toque de 44 px. Use Lucide, cor coral com ícone e texto, e evite brilho ou sombras pesadas. Áudio silenciado por padrão.
- Fundamente domínio em respostas e recuperação espaçada. Preserve independência de XP, tempo e leitura. Resets local e geral exigem confirmação explícita.
- Valide alterações de conteúdo, TypeScript, testes essenciais e build antes de preparar o PR. Atualize docs/STATUS.md quando houver pendências relevantes.

## Direção artística obrigatória — Inteligência Editorial

- SOaprender deve ter identidade autoral, acadêmica contemporânea, elegante e motivadora. Evite aparência de template de IA: hero decorativo, grades de cards idênticos, excesso de caixas, bordas, pills, gradientes genéricos, sombras pesadas e espaços desperdiçados.
- Leia DESIGN.md como contrato de experiência. Priorize hierarquia tipográfica, composição editorial, ritmo, contraste e alinhamento antes de efeitos. Referências: Linear (precisão), Brilliant (interatividade didática), Readwise Reader e Apple Books (leitura), Duolingo (progressão adulta, sem copiar estética).
- A home deve responder o que estudar agora, por quê, o que revisar e como o estudante evolui. Use apenas dados reais; ausência de dados deve ser explícita. Não invente prioridades históricas FCC nem indicadores.
- Aplique carga cognitiva, agrupamento visual, autonomia, competência, recuperação ativa, revisão espaçada e feedback formativo. Distinga evidência científica de hipótese de design; não prometa aprendizagem por tipografia, cores, XP ou estímulos de dopamina. Sem padrões manipulativos.
- Preserve conteúdos, IDs, progresso, backup, acessibilidade, motores e funcionalidades existentes. Não refatore por estética. Uma interface reutilizável para todas as unidades.
- Prototipe as telas principais antes do redesign integral; valide direção visual com o usuário. Use DESIGN.md para decisões técnicas simples, sem novas rodadas de planejamento. Teste leitura, teclado, contraste, responsividade e fluxos essenciais.
- Trabalhe com agilidade e precisão: ChatGPT para estratégia/conteúdo, Codex para implementação, GitHub como fonte oficial. Não usar Work. Não duplicar documentação nem realizar verificações redundantes. Entregas incrementais; manter a meta de primeira semana sem sacrificar qualidade científica.

## Identidade visual aprovada em 25/11/2026
Adotar Editorial Tecnológico Premium nos temas claro e escuro, com a mesma hierarquia e estrutura. Proibidas fotografias decorativas: usar SVG autoral, silhuetas, curvas de nível, diagramas e representações conceituais leves. Menu lateral compacto no desktop, recolhível, e navegação adaptada ao celular. Painel auxiliar de desempenho apenas quando houver espaço, sem poluir leitura. Não reproduzir indicadores, unidades, nomes ou funcionalidades fictícias dos protótipos. Todas as seis disciplinas reais devem aparecer. Preservar motores e dados; implementar redesign incremental.

## Ambiente de leitura aprovado
Implementar três layouts de leitura: integrado (sumário esquerdo, teoria central, ferramentas pedagógicas à direita), expandido (painéis recolhíveis independentemente) e Foco Total (ocultar navegação, HUD, XP, notificações e painéis acessórios; manter saída acessível). Foco Total é uma preferência de layout independente dos eixos aparência e intensidade Foco/Arena. Preservar posição de leitura, progresso e preferência; oferecer controles visíveis, teclado e retorno ao layout anterior. Manter largura confortável de parágrafos mesmo em tela expandida; permitir diagramas e tabelas mais largos. Aplicar a todas as unidades via componente reutilizável, sem criar conteúdo ou funcionalidades fictícias.

### Refinamento aprovado: leitura imersiva
A instrução anterior de três layouts não exige seletor de três modos. O Foco Total deve ser um recurso auxiliar e discreto de leitura, acionado por pequeno ícone de expansão com nome acessível, especialmente útil em textos longos. Ocultar cabeçalhos, menus, painéis e HUD, deixando apenas conteúdo, diagramas e mapas, com controle discreto de saída e tecla Escape. Preservar posição de leitura e restaurar layout anterior. Permitir recolher painéis independentemente no layout normal. Manter medida confortável dos parágrafos, mesmo com área de tela inteira disponível. Não confundir com intensidade Foco/Arena.

**Controle de imersão:** exibir somente o ícone Lucide Maximize/Minimize, sem rótulo textual permanente. Tooltip discreto “Leitura imersiva” ao passar o mouse ou receber foco de teclado; no estado ativo, “Sair da leitura imersiva”. Manter nome acessível (aria-label), alvo de toque de 44 px e saída via Escape. Esta regra prevalece sobre exemplos anteriores com texto visível.

## Ambiente de questões FCC aprovado
Adotar composição Editorial Tecnológico Premium: enunciado e cinco alternativas A–E legíveis, seleção seguida de confirmação explícita, eliminação reversível de alternativas sem revelar gabarito, navegação de sessão e feedback somente após confirmar. Exibir justificativa do gabarito e análise individual dos distratores conforme dados reais; indicar corretamente questões inéditas no padrão FCC e estado editorial. Não inventar origem, estatísticas ou links. Modo Foco sem cronômetro e combos; Arena opcional com timer e gamificação. Painel de feedback recolhível, disponível após resposta, e ícone discreto de imersão com tooltip acessível. Em telas pequenas, feedback abaixo da questão. Preservar respostas, progresso, teclado e acessibilidade; não confundir velocidade ou XP com domínio. Protótipo aprovado como referência de composição, não como fonte de dados.

## Flashcards inteligentes — protótipo aprovado
Adotar o primeiro protótipo de flashcards da conversa como referência visual: composição Editorial Tecnológico Premium, cartão central espaçoso, tipografia editorial legível, navegação lateral recolhível, painel auxiliar opcional de progresso e revisão. Pergunta isolada inicialmente; resposta e pistas que revelem o gabarito devem permanecer ocultas até ação explícita (Mostrar resposta ou atalho acessível). Após revelação, oferecer Errei, Difícil, Bom e Fácil; mostrar intervalos calculados pelo motor real de repetição espaçada, nunca fixos ou fictícios. Autoavaliação não equivale a acerto objetivo. Preservar progresso, acessibilidade, navegação por teclado, temas claro/escuro, ícone discreto de imersão e responsividade. Evitar controles redundantes e fotografias decorativas. Usar dados e conteúdo reais do bundle. Prototipagem das quatro telas principais concluída; próxima etapa: implementação consolidada no Codex, sem reconstruir motores, acervo ou persistência. As referências aprovadas estão em [docs/](docs/README.md).

## Contrato pedagógico e científico obrigatório
Leia `docs/ARQUITETURA_APRENDIZAGEM.md` antes de criar, adaptar ou publicar conteúdo. A expansão deve ser completa no escopo de cada unidade, com auditoria crítica, evidências e estados honestos. Recursos didáticos reais são permitidos e necessários quando pertinentes; a restrição anterior a fotografias decorativas não proíbe mapas oficiais, imagens orbitais ou fotografias científicas. A meta de sete dias é de primeira versão funcional, não autorização para declarar as 45 unidades auditadas sem evidência. Preservar a aplicação e publicar por lotes prioritários.
