# Arquitetura do SOaprender

A aplicação React usa TypeScript strict, Vite com base relativa, Tailwind CSS, Zustand, Lucide React e Framer Motion. GitHub Pages serve o build estático.

- `seduc-ma-bundle.json` contém o edital, a matriz estratégica, o perfil FCC e o conteúdo. `src/content/` valida o formato e indexa unidades e exercícios pelos identificadores originais.
- `src/engine/` calcula revisões, domínio, XP e sequência diária a partir das tentativas. `IndexedProgressRepository` separa preferências e histórico em registros de uma transação IndexedDB. A migração usa o `LocalStorageAdapter`, e o backup conserva o formato JSON v1.
- `src/store/` liga o motor ao Zustand. A interface confirma mudanças após o commit e notifica outras abas. O checkpoint de prática no `sessionStorage` guarda o rascunho e a posição por sessão. A chave de submissão impede a duplicação da mesma resposta.
- `src/components/` contém a trilha, teoria em Markdown, sínteses, prática, revisões e configurações. Disciplinas, unidades, alternativas e referências são renderizadas a partir dos dados.

O domínio divide a soma das evidências pelo total de questões da unidade. Um acerto sem chute vale meia evidência. Uma recuperação correta após pelo menos 24 horas desde a tentativa anterior completa a evidência do item. Erro ou chute anulam a evidência daquele item. Flashcards alimentam a revisão e o XP. A agenda usa uma adaptação do SM-2 com retorno em 10 minutos após erro e intervalos em dias após recuperação.

## Integração multicurso — RC1 (19/12/2026)
- Geografia mantém a raiz e as chaves v1. O portal em `cursos/` e EE-Pedagogia em `ee-pedagogia/` são entradas do build Pages. A homologação privada permanece separada.
- `src/core/learning.ts` compartilha a regra pura de revisão, domínio e XP. `src/core/courseStorage.ts` oferece transações genéricas usadas em Pedagogia.
- `CourseUIContext` compartilha componentes; a configuração Vite isola o catálogo Geo no build Ped. Os estados, backups e namespaces continuam independentes; verdadeiro/falso de Pedagogia é recuperação manual, sem XP ou agenda automática.
- Os catálogos mantêm três visões: `catalog` (histórico canônico), `revised` (CA-003) e `curriculum` (prática elegível). IDs, gabaritos e estados editoriais continuam preservados. Ver [CA-003](docs/ca003/README.md).
- Publicação manual mediante SHA autorizado; validação de PRs não implica deploy.
