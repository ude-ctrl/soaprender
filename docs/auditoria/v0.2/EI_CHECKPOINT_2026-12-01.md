# EI — Auditoria técnica v0.2 / checkpoint 01
Data de trabalho: 01/12/2026 (America/Fortaleza).
Base main: f620f44088d287d56faa0fde14cda3dfab0cce45. PR #19 em rascunho.
Evidências reutilizadas: auditoria v0.1, CA-002 lote 01, DE-002, EI-002 registro editorial, CI 46770188500.
Commit funcional b6ddd2803bda5e3ad61e4326b549aeb435cf8b0e: CI 46778358917, 25/25 Vitest, 8/8 Playwright Chromium, typecheck e build aprovados; npm ci reportou 0 vulnerabilidades (não é auditoria de segurança integral). Deploy do PR explicitamente ignorado.

## Intervenções
- CA-007 / P1: permutação bijetiva determinística por submissão, versão de apresentação 1. Sessões anteriores sem campo preservam ordem canônica. Escolha, eliminação e avaliação continuam usando chave canônica; feedback informa correspondência de letras. Triagem lexical das 628 questões: sete referências a letras relacionadas a elementos do problema, nenhuma referência direta à ordem identificada; não equivale a revisão semântica integral.
- EI / P1: snapshots originais de 9 questões e 3 cartões revisados no CA-002 em src/content/ca-002-legacy.json; versões históricas rotuladas, sem reclassificação. Rascunho de item corrigido só substituído após ação explícita. Metadados opcionais de revisão/apresentação mantêm formato v1 e chaves de armazenamento. Não foram modificados conteúdos científicos vigentes, IDs, algoritmo de agendamento, XP ou domínio.
- DE-002 A: implementação anterior e testes aprovados; latência, compatibilidade e inspeção assistiva ainda exigem evidência adicional.
- DE-002 B/C: microtextos/semântica pendentes de validação CA; não homologados.

## Cobertura por dimensão (12 exigidas; não confundir cobertura de testes com homologação)
| Dimensão | Evidência | Estado |
|---|---|---|
| Estabilidade | typecheck, build, testes e regressões Chromium | parcial |
| Persistência | migração v1, IndexedDB, sessão e recarga | parcial |
| Integridade do progresso | letras canônicas, comparação de evidências, rascunhos | parcial |
| Histórico | resultado original, snapshot e registro de revisão; sem reclassificar | parcial |
| Backups/restauração | compatibilidade v1 e importação testadas; corrupção/cancelamento ampliados nesta entrega | parcial |
| Concorrência entre abas | gravações e preferências concorrentes, regression CI | parcial |
| Desempenho | build JS 2247,35 kB minificado, 640,89 kB gzip; aviso Vite >500 kB; medir busca | parcial / P2 |
| Integridade estrutural | catálogo 45 unidades, 628 questões, 1027 cartões; IDs/gabaritos preservados | automatizada, não científica |
| Atividades | questões/flashcards/revisões, recarga e permutação | parcial |
| Compatibilidade | Chromium, mobile simulado 320px; Firefox/WebKit/dispositivos reais pendentes | parcial |
| Segurança | npm ci 0 vulnerabilidades reportadas; sanitização e dependências exigem revisão direcionada; sem pentest | parcial |
| Publicação/deploy | main CI 46752970908 aprovada; PR #19 sem deploy; acesso público independente pendente | parcial |

Novo arquivo tests/browser/audit-v02.pw.ts: testes de histórico com exportação, backup inválido/cancelamento e medição de busca com 30 consultas. Resultados devem ser confirmados no CI do commit que inclui este checkpoint; não presumir aprovação. Latência inclui automação e dois frames, índice aquecido, não é medição de dispositivo real.

P0: nenhum defeito crítico reproduzido nos cenários executados, não significa ausência de P0 no sistema.
P1: validação cruzada CA/DE, prova adicional de histórico, testes em navegadores alternativos; falhas relevantes bloqueiam merge.
P2: tamanho do bundle (não refatorar sem medir benefício), desempenho, requisitos de acesso/zoom/contraste. P3: ajustes de acabamento somente após prioridades.
Sem merge, sem publicação. A coordenação decide após homologação. Não repetir auditoria geral nem testes de commits inalterados.
