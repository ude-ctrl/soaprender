# SOaprender

**Contexto institucional para assistentes de IA:** ao trabalhar neste repositório pela primeira vez, leia [AGENTS.md](AGENTS.md), [Direção Executiva — protocolo universal](docs/DIRECAO_EXECUTIVA.md) e [estado atual](docs/STATUS.md). Os protocolos especializados de [CA](docs/agentes/CA.md), [DE](docs/agentes/DE.md) e [EI](docs/agentes/EI.md) definem os mandatos de cada papel. O protocolo institucional identifica os papéis CA, DE e EI e recupera a continuidade do projeto sem depender da memória da conta.

Plataforma de estudo para Professor de Geografia da SEDUC-MA, código 17, com questões inéditas no padrão FCC. O acervo inicial está em auditoria editorial.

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

O conteúdo vem de `seduc-ma-bundle.json`. Tentativas e preferências ficam no navegador. Os backups JSON podem ser exportados e importados em Ajustes.

## Publicação

Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions** como fonte. O workflow verifica PRs, testa e publica o build em pushes para `main`.

https://ude-ctrl.github.io/soaprender/

Para executar também as regressões de navegador após o build:

```sh
npx playwright install chromium
npm run test:browser
```

## Avaliação experimental DE v1.4

A Missão 007 dispõe de versão privada com histórico isolado para avaliação do proprietário. [Acesso, build portátil e evidências](docs/experimento-de-v1.4/README.md)
