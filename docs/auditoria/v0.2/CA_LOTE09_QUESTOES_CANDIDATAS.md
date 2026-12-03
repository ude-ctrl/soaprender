## 6. Questões candidatas (não integradas)

Todas autorais, dados hipotéticos, nível editorial intermediário; não são questões oficiais da FCC. IDs reservados como candidatos; conferir unicidade antes da inclusão. Cada item tem uma única chave na hipótese descrita.

### T1 — CG-INF-01-CA09-Q001 — Arquivos e utilitários

Uma servidora precisa enviar 12 mapas PDF sem alterar seu formato e manter uma cópia recuperável independente. Ela usa o Explorador do Windows desktop. Qual procedimento atende às duas finalidades?

A. Renomear todos para .zip e mover o único conjunto para a pasta sincronizada.
B. Compactar os PDFs em um arquivo ZIP, conferir a extração e manter outra cópia em local independente com restauração testada.
C. Criar atalhos dos PDFs e compactar apenas os atalhos; manter os originais no mesmo disco.
D. Exportar cada PDF como imagem, apagar os originais e confiar na Lixeira como backup permanente.
E. Copiar os PDFs para outra pasta do mesmo disco e considerar garantida a recuperação em caso de falha física do disco.

**B.** Empacotamento não altera necessariamente o formato interno dos arquivos; teste de extração e cópia independente atendem às finalidades. A renomear não converte; C atalhos não contêm necessariamente o arquivo; D modifica representação e Lixeira não é backup; E cópia no mesmo disco não cobre falha física. Fonte F01/F06 e §§3/5. Aceite: arquivos originais preservados; não tratar compactação como criptografia.

### T2 — CG-INF-02-CA09-Q001 — Planilha

No Excel em português, A1 contém o número 0; A2 contém o texto “pendente”; A3 está realmente vazia; A4 contém uma fórmula que retorna texto vazio (=""); A5 contém o número 12. Quais são, respectivamente, os resultados de =CONT.NÚM(A1:A5) e =CONT.VALORES(A1:A5)?

A. 1 e 3.
B. 2 e 3.
C. 2 e 4.
D. 3 e 4.
E. 2 e 5.

**C.** Zero e 12 são numéricos. Os dois números, o texto e a cadeia vazia retornada por fórmula são contados por CONT.VALORES; A3 não. A exclui zero e a fórmula; B exclui cadeia vazia; D inclui um valor não numérico na primeira contagem; E inclui célula realmente vazia. F03/F04. Validar execução no Excel com localidade indicada. Não usar o mesmo exemplo no conteúdo introdutório.

### T3 — CG-INF-03-CA09-Q001 — Rede e serviço

Em uma rede escolar, o acesso autorizado a um servidor local por endereço IP funciona; ao usar seu nome de domínio interno, a resolução informa que o nome não foi encontrado. Outros serviços locais continuam acessíveis. Qual hipótese é mais diretamente compatível com os sintomas, sem afirmar causa única?

A. O formato do arquivo do servidor é inválido, pois o IP funciona.
B. A permissão de edição do documento foi revogada, pois todo erro de nome é de autorização.
C. O cache de imagens do navegador precisa necessariamente ser apagado para tornar a rede local acessível.
D. A configuração ou o registro do serviço de resolução de nomes merece verificação; o sucesso por IP indica que alguma conectividade com o servidor existe.
E. O enlace com a internet pública é obrigatoriamente a causa, pois redes locais não resolvem nomes internamente.

**D.** O erro de resolução e o acesso por IP sustentam investigação do DNS, sem excluir outras hipóteses. A não decorre dos sintomas; B confunde resolução e autorização; C não prova causa; E intranet pode usar DNS interno. Fonte §1–2. Avalia diagnóstico conceitual básico, sem procedimentos invasivos.

### T4 — CG-INF-04-CA09-Q001 — Recuperação e segurança

Uma escola dispõe de backup completo de domingo e incrementais válidos de segunda e terça. O de terça registra o estado anterior a um incidente de quarta. A equipe já conteve o incidente e verificou as cópias. Para restaurar convencionalmente o estado de terça e reduzir a exposição das cópias a ataques futuros, qual ação é adequada?

A. Restaurar o completo e ambos os incrementais; manter cópia independente offline ou imutável e testar restauração.
B. Restaurar somente o incremental de terça; ativar sincronização como única cópia adicional.
C. Restaurar o completo e somente o incremental de terça; manter todas as cópias conectadas permanentemente.
D. Restaurar apenas o completo; considerar que o firewall recuperará as alterações de segunda e terça.
E. Restaurar os dois incrementais sem a base completa; excluir as cópias anteriores antes de verificar os dados.

**A.** Cadeia convencional depende da base e incrementais posteriores; cópia protegida e testes reduzem risco. B falta base e cadeia; C falta segunda; D não recupera alterações; E falta completo, eliminação prematura. F06. Não prometer recuperação sem validade dos backups.

### T5 — CG-INF-05-CA09-Q001 — LGPD e uso de IA

Uma secretaria define a finalidade e os critérios de um tratamento de dados pessoais. Um prestador contratado realiza operações conforme instruções da secretaria. O prestador pretende enviar a base integral, com identificadores e dados de saúde, a uma ferramenta generativa não autorizada para produzir um resumo estatístico. Qual análise está correta?

A. O prestador é controlador apenas por operar a ferramenta, e pagamento de licença torna o tratamento automaticamente legítimo.
B. A secretaria é operadora; os dados de saúde deixam de ser sensíveis quando usados em relatório estatístico.
C. A secretaria é controladora, mas a autorização para tratar os dados implica liberdade irrestrita de compartilhamento com qualquer serviço externo.
D. O encarregado substitui controlador e operador nas decisões sobre o tratamento e pode afastar os requisitos legais por aprovação interna.
E. A secretaria exerce papel de controladora e o prestador de operador no cenário descrito; devem ser avaliados finalidade, base legal adequada a dados sensíveis, instruções lícitas, minimização, segurança e autorização antes de qualquer envio.

**E.** Os papéis são definidos pela decisão e operação em nome de outro agente; dados de saúde identificáveis são sensíveis; contrato não autoriza uso irrestrito. A licença não determina papel ou base; B inverte papéis e confunde finalidade com anonimização; C extrapola autorização; D encarregado não substitui agentes nem afasta a LGPD. F07/F08. Usar dados fictícios em testes; não exigir compartilhamento real.

## Estado executivo
Cinco candidatas fora do catálogo ativo, sem mudança de métricas. T2: aplicação próxima (contagem de células com zero, texto, fórmula que retorna texto vazio e célula realmente vazia); não atribuir transferência independente. Resultado 2 e 4 conferido documentalmente; execução em Excel/Google Planilhas na configuração indicada pendente. T5: chave E preservada como proposta, mas distratores exigem refinamento para maior plausibilidade e discriminação antes de ingresso. Nenhuma candidata autorizada para ativação.
