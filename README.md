# SOaprender

**Contexto institucional para assistentes de IA:** ao trabalhar neste repositório pela primeira vez, leia [AGENTS.md](AGENTS.md), [Direção Executiva — protocolo universal](docs/DIRECAO_EXECUTIVA.md) e [estado atual](docs/STATUS.md). Os protocolos especializados de [CA](docs/agentes/CA.md), [DE](docs/agentes/DE.md) e [EI](docs/agentes/EI.md) definem os mandatos de cada papel. O protocolo institucional identifica os papéis CA, DE e EI e recupera a continuidade do projeto sem depender da memória da conta.

Plataforma de estudos para Geografia (SEDUC-MA, cargo 17) e EE-Pedagogia (referência curricular histórica e provisória), com questões inéditas no padrão FCC. Consulte as evidências e ressalvas editoriais em [STATUS](docs/STATUS.md).

## Desenvolvimento

Com Node.js 24:

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm test
npm run build
```

Geografia usa `seduc-ma-bundle.json`; EE-Pedagogia usa `src/courses/ee-pedagogia/bundle.json`. Os catálogos têm revisões CA-003 e uma projeção de prática. Tentativas, preferências e backups são independentes por curso; dados locais não sincronizam entre dispositivos.

## Publicação

Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions** como fonte. O workflow verifica PRs e pushes para `main`. A publicação **não é automática**: exige execução manual (`workflow_dispatch`) na `main`, com `approved_sha` igual ao SHA completo expressamente autorizado pelo proprietário.

- [Geografia (raiz preservada)](https://ude-ctrl.github.io/soaprender/)
- [Portal dos cursos](https://ude-ctrl.github.io/soaprender/cursos/)
- [EE-Pedagogia](https://ude-ctrl.github.io/soaprender/ee-pedagogia/)

Para executar também as regressões de navegador após o build:

```sh
npx playwright install chromium
npm run test:browser
```

## Avaliação experimental DE v1.4

A Missão 007 dispõe de versão privada com histórico isolado para avaliação do proprietário. [Acesso, build portátil e evidências](docs/experimento-de-v1.4/README.md)
