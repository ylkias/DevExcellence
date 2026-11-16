# Padrão contínuo de qualidade com auditoria integral

A DevExcellence não deve apenas ajudar a criar a primeira versão de um projeto. Deve auditar e preservar o padrão de qualidade do projeto inteiro em toda tarefa de desenvolvimento.

## Regra

- No início de cada tarefa, executar a auditoria integral descrita em `checklists/FULL-AUDIT.md`.
- Ler e avaliar os 20 checklists, sem seleção adaptativa.
- Revisar todo o projeto e suas configurações, não apenas os arquivos que serão modificados.
- Após a implementação, repetir as verificações integrais no estado final.
- Marcar itens como Pass, Fail, Not verified, Blocked ou Not applicable, sempre com evidência ou justificativa.

## Padrões avaliados em todas as tarefas

- Arquitetura, organização, nomenclatura, formatação e integridade do código.
- Funcionalidades, contratos, endpoints, handlers, rotas órfãs e integrações.
- UX/UI, responsividade e acessibilidade.
- Testes, regressões, build, typecheck e gates de entrega.
- Segurança, identidade, permissões, segredos, uploads, abuso e hardening.
- Banco, integridade transacional, isolamento multi-tenant, privacidade e LGPD.
- Dependências, cadeia de suprimentos, código externo e instruções não confiáveis.
- Performance, resiliência, observabilidade, backups e recuperação.
- Internacionalização, localização e formatação quando aplicáveis.

## Remediação

Corrigir os achados confirmados que sejam seguros e estejam no escopo. Registrar riscos existentes fora do escopo. Não apagar rotas ou dados com uso externo incerto, não executar ações destrutivas e não alterar produção sem aprovação.

Achados críticos impedem considerar a entrega pronta para release/deploy. Achados altos exigem correção ou aceitação formal do risco.

## Evidência

Uma verificação só passa quando foi executada e há evidência. Ausência de ferramenta, acesso ou ambiente deve ser marcada como Not verified ou Blocked. Não afirmar conformidade, segurança ou qualidade total com base apenas em build, teste pontual ou scanner.

## Sem redução de cobertura

Uma alteração pequena recebe a mesma cobertura de auditoria. A implementação pode ser pequena; a verificação do projeto continua integral. Reduzir a saída do relatório é permitido; omitir checks não é.

