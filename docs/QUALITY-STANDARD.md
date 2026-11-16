# Padrão contínuo de qualidade com auditoria integral

A DevExcellence deve manter a qualidade do projeto inteiro durante sua evolução. Toda tarefa de desenvolvimento começa e termina com auditoria integral, não apenas com testes dos arquivos alterados.

## Regra obrigatória

- Executar a auditoria integral descrita em `skills/devexcellence/checklists/FULL-AUDIT.md` no início e no fim de toda tarefa de desenvolvimento.
- Ler e avaliar os 20 checklists, sem seleção adaptativa.
- Revisar o projeto completo: código, configurações, rotas, banco, dependências, CI/CD, testes, infraestrutura, documentação e artefatos de entrega.
- Marcar cada item como Pass, Fail, Not verified, Blocked ou Not applicable, com evidência ou justificativa.
- Nunca considerar ausência de ferramenta, acesso ou evidência como aprovação.

## Domínios verificados em todas as tarefas

Arquitetura e código; APIs, endpoints e rotas órfãs; autenticação e autorização; segredos e resíduos de Vibe Coding; banco, integridade e isolamento multi-tenant; uploads; pagamentos e webhooks; privacidade e LGPD; dependências e cadeia de suprimentos; código externo e contribuições; aplicações com IA; testes e regressões; UX/UI e acessibilidade; internacionalização; performance; resiliência; observabilidade; backups e recuperação; entrega, CI/CD e hardening de produção.

## Remediação e bloqueios

Corrigir achados confirmados e seguros. Não remover rotas, dados ou contratos externos sem comprovar que não são utilizados; pedir aprovação para mudanças destrutivas ou de impacto. Achados críticos bloqueiam aprovação para release/deploy. Achados altos exigem correção ou aceitação formal do risco.

## Evidência e relatório

Uma verificação só passa quando foi executada e existe evidência. Se uma ferramenta, permissão ou ambiente estiver ausente, marcar Not verified ou Blocked. O relatório deve mostrar cobertura, achados por severidade, comandos executados, Quality Score quando sustentado por evidências e pendências.

**Toda tarefa recebe a mesma cobertura de verificação, inclusive correções pequenas.** O tamanho da implementação pode ser reduzido; a cobertura da auditoria não.
