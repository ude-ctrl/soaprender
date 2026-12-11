# Missão 007 · Encerramento do refinamento DE v1.4

**Acesso do proprietário.** [Abrir a versão experimental privada](https://soaprender-ensaio-de14.cheerfulzebu8.chatgpt.site) · [Baixar o build portátil](./SOaprender-DE-v1.4.zip) · [PR #26 integrado](https://github.com/ude-ctrl/soaprender/pull/26)

O aplicativo usa o catálogo completo e começa com histórico experimental vazio. No início, abra uma unidade pela busca. No leitor, o ícone de lista ao lado do Foco Total abre o sumário. Na mesma barra, os botões **−** e **+** ajustam a fonte de 16 a 24 px. Cada toque muda 1 px e mantém o trecho visível. Ao atingir um limite pelo teclado, o foco passa ao botão que permite voltar. A central de ajustes no topo mostra o mesmo tamanho e permite ajustar a entrelinha. O botão de expansão ativa o **Foco Total**. Dentro dele, **Ambientes de estudo** dá acesso a teoria, questões, flashcards e revisão. **Escape** fecha primeiro o diálogo aberto. Os perfis ficam disponíveis no painel de ajustes de leitura.

Para usar o ZIP, extraia todo o conteúdo e execute `python3 -m http.server 4174 --bind 127.0.0.1 --directory dist` na pasta do LEIA-ME. No Windows com o inicializador do Python, substitua `python3` por `py -3`. Abra `http://127.0.0.1:4174/`.

## Checkpoint definitivo do ciclo

O proprietário homologou a candidata `9ae9975` e autorizou a publicação. O PR #26 entrou na `main` pelo commit `0b29c63d3e7ec7f668ad278717292dc7e81c4424`. A versão estável do encerramento é [`stable-de-v1.4`](https://github.com/ude-ctrl/soaprender/tree/stable-de-v1.4). A tag `stable-pre-de-v1.4` conserva a base anterior.

O Pages usa `npm run build` e publica `dist/`. Essa edição abre o mesmo IndexedDB, rascunhos, preferências de layout e canal entre abas da versão anterior. Os tamanhos de leitura Menor e Maior correspondem a 17 e 22 px. O modo Padrão segue a tipografia aprovada. Para o ensaio privado, `npm run build:experiment` gera `dist-experiment/` com o prefixo de isolamento anterior. O ZIP contém essa edição privada.

Na aceitação, a versão da tag gravou uma questão e um flashcard. A candidata abriu esses dados na mesma origem, manteve os 12 XP medidos, a aparência escura, o modo Arena, a fonte Maior, o menu recolhido e o rascunho com a alternativa B. O JSON v1 reexportado coincidiu com o original. Após responder à terceira atividade, o build da tag leu os três registros e exportou o mesmo JSON da candidata. O experimento permaneceu com histórico próprio durante todo o ensaio.

O SOaprender Geografia passa ao regime de manutenção. O registro da versão estável reúne o commit final e a execução de publicação. [Produção](https://ude-ctrl.github.io/soaprender/) · [Registro da versão estável](https://github.com/ude-ctrl/soaprender/releases/tag/stable-de-v1.4) · [Publicação do PR integrado](https://github.com/ude-ctrl/soaprender/actions/runs/48690469219)

## Base e implementação

| Referência | Resultado verificado |
|---|---|
| Base da implementação | `e280bb8d57adda17b9646d900b619dc5fb621ae5` nas duas branches ao iniciar. PR #25 integrado e publicação da base concluída no run 47151232918. |
| Segurança | Tag anotada remota `stable-pre-de-v1.4`, objeto `f06aff5d824b1a20b26fea532c27d61bffc21778`, aponta para a base. |
| Branch existente | `experiment/de-v1.4-editorial-geografico` |
| Código do build | `a54974f57714d5ed4390fee911525fd7d1271a3b`. Refinamento da barra do leitor sobre a implementação inicial `0c839a3`. |
| Origem da referência | HTML v1.4 fornecido pelo proprietário, SHA-256 `280f8cdad1b533f3901f7eeb0529f8aa5870f2890d808d29570523c4eb271dda`. As paletas, perfis e parâmetros vieram da proposta embutida. Os quatro arquivos do pacote técnico DE não foram fornecidos separadamente. |

O leitor e a prática mantêm as fontes locais Source Serif 4, Source Sans 3 e Manrope. Padrão usa texto de 18 px, entrelinha 1,70, coluna de até 760 px e títulos de peso 560. Escuro aplica fonte sem serifa, contraste reforçado, verde luminoso e sombra suave. Conforto usa leitura de 21 px, entrelinha 1,85 e coluna de até 680 px. Ajustes manuais são identificados como **Personalizado**. A central apresenta os exemplos reais em abas para que a questão completa também caiba no celular. Preferências de som, movimento, foco, exibição dos distratores e relógio de treino são independentes do perfil visual.

As mudanças se concentram em `App`, `UnitPage`, `Practice`, `ReviewPage`, `Settings`, nos controles de foco, sumário e personalização e em `experiment.css`. Os módulos de estado ligam as preferências e os checkpoints ao armazenamento exclusivo do experimento. O diff completo está no PR.

## Verificações

| Verificação | Evidência |
|---|---|
| Node 24, instalação pelo lockfile, typecheck, Vitest e build Vite | Typecheck e build concluídos. 42 testes unitários aprovados em 12 arquivos. O Vite sinalizou um chunk acima de 500 kB. |
| Chromium | 21 testes de navegador aprovados localmente. Cobrem sincronização dos atalhos de fonte com a central, preservação do trecho visível, foco nos limites de tamanho, recarga, sessão, Foco Total, teclado, sumário, perfis, histórico, importação e concorrência entre abas. |
| Firefox e WebKit | [Testes do build em Firefox e WebKit](https://github.com/ude-ctrl/soaprender/pull/26/checks). A instalação local dos binários esbarrou em HTTP 403 no CDN do Playwright. |
| CI principal | [Verificação do build experimental](https://github.com/ude-ctrl/soaprender/pull/26/checks) |
| Layout | Início, teoria, Foco Total, questões, flashcards, revisão e personalização em 1440×900, 1024×768, 390×844, 320×568, 568×320 e 720×450. Sem transbordamento horizontal da página nessas verificações. A barra contínua de progresso corrige a rolagem causada por 58 segmentos na sessão de Cartografia. |
| Zoom | Zoom nativo do Chromium em 200%. A largura CSS passou de 1440 para 720 e a razão de pixels de 1 para 2. Busca, sumário, Foco Total, resposta, feedback e central foram exercitados. |
| Contraste em três perfis | Texto principal sobre o fundo entre 9,60:1 e 15,83:1. Texto secundário a partir de 4,80:1, borda essencial sobre o painel a partir de 3,53:1. A avaliação dirigida cobre também teclado, Escape e retorno de foco. A homologação integral WCAG e a avaliação com tecnologias assistivas continuam abertas. |
| Catálogo e dados | Bundle idêntico à base, SHA-256 `46f9627e8a8788c035b7c049d03254450ad3eb576b6158d5b0f32e2292c069a5`. Contagem direta de 45 unidades, 628 questões e 1.027 flashcards. Diff vazio em `src/content` e `src/engine`. As candidatas continuam fora do catálogo ativo. |

## Isolamento e restauração

A versão privada usa outra origem. Dentro do próprio build, o prefixo `de-v1.4:` separa banco IndexedDB, migração do localStorage, sessões, preferências e BroadcastChannel. O backup continua em JSON v1. A exportação inclui as preferências do formato v1 e o histórico. Os novos ajustes de apresentação ficam no navegador do experimento.

No ensaio, os builds da tag e do experimento foram servidos sob **a mesma origem**, em caminhos diferentes. Com dados sintéticos, o experimento produziu duas tentativas e a versão da tag começou vazia. A versão da tag importou o backup experimental, reexportou conteúdo idêntico e gravou uma terceira tentativa. O histórico experimental continuou com duas. Uma nova resposta no experimento também preservou o histórico da versão da tag.

**Durante a avaliação**, basta fechar a versão experimental e voltar à [produção](https://ude-ctrl.github.io/soaprender/). Para reconstruir a base em outro diretório, use os comandos abaixo a partir de um clone do repositório com Node 24.

```sh
git fetch origin tag stable-pre-de-v1.4
git rev-parse 'stable-pre-de-v1.4^{commit}'
git worktree add --detach ../soaprender-estavel stable-pre-de-v1.4
cd ../soaprender-estavel
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4175
```

Confira o SHA da tag na tabela acima. A tag recupera o código. Para recuperar histórico, use um backup JSON do estudante. Antes de uma restauração em produção, exporte o backup. Faça a reversão em PR dedicado e verifique as mudanças posteriores à integração.

## Evidências visuais

| Ambiente | Capturas |
|---|---|
| Início | [Desktop](capturas/01-inicio.png) · [Celular](capturas/02-inicio-celular.png) · [Bancada de referência](capturas/bancada-inicio.png) |
| Teoria e navegação | [Barra em celular](capturas/barra-leitura-390.png) · [Barra em janela de 700 px](capturas/barra-leitura-700.png) · [Leitor](capturas/03-teoria.png) · [Sumário aberto](capturas/04-sumario.png) · [Bancada de referência](capturas/bancada-teoria.png) |
| Foco Total | [Leitura](capturas/05-foco-total.png) · [Tela compacta](capturas/06-foco-compacto.png) |
| Prática | [Feedback da questão](capturas/07-feedback.png) · [Flashcard revelado](capturas/08-flashcard.png) · [Revisão](capturas/09-revisao.png) |
| Personalização | [Padrão](capturas/10-padrao.png) · [Escuro](capturas/11-escuro.png) · [Conforto](capturas/12-conforto.png) · [Celular](capturas/13-central-celular.png) · [Zoom 200%](capturas/14-zoom-200.png) |

O proprietário aprovou a integração visual. A homologação científica permanece com o CA.
