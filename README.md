# DevExcellence

**Desenvolva, corrija e evolua aplicações conversando com sua IA.**

A DevExcellence é uma skill que orienta agentes de programação com IA durante o desenvolvimento de software. Você descreve o que precisa em linguagem natural; o agente analisa o projeto, realiza as alterações possíveis e verifica o resultado conforme as instruções da skill.

A DevExcellence complementa o agente utilizado. Ela não é um modelo de IA nem executa tarefas de forma independente ou em segundo plano.

## O que a DevExcellence ajuda a fazer

A Skill orienta o agente a identificar, corrigir, prevenir e validar problemas como:

- **Bugs e erros:** localizar causas, corrigir falhas e evitar regressões.
- **Código e arquitetura:** refatorar, organizar módulos, remover duplicações e preservar padrões existentes.
- **Autenticação:** corrigir login, sessões, JWT, recuperação de senha e MFA.
- **Autorização e permissões:** corrigir falhas de acesso, RBAC, controle por usuário, perfil e recurso.
- **RLS (Row-Level Security):** revisar e corrigir políticas de leitura e escrita no PostgreSQL/Supabase, evitando acesso indevido entre usuários e empresas.
- **Multi-tenant:** corrigir isolamento de dados, contexto do tenant e acesso entre organizações.
- **APIs e endpoints:** corrigir rotas, validações, middlewares, exposição indevida e contratos de API.
- **Rotas órfãs e obsoletas:** identificar endpoints sem uso, duplicados ou depreciados e avaliar sua remoção com evidências.
- **Resíduos de Vibe Coding:** localizar e remover rotas temporárias, mocks expostos, credenciais de teste e atalhos de desenvolvimento confirmados.
- **Segredos e hardcode:** localizar chaves, tokens, senhas e credenciais no código e no histórico disponível; orientar rotação quando houver exposição.
- **Segurança de aplicações:** identificar riscos como SQL Injection, XSS, CSRF, SSRF, IDOR, mass assignment e validação insuficiente.
- **Auditoria de segurança com PDF:** detectar a stack e revisar isolamento de dados, permissões server-side, IDOR em todos os handlers, segredos expostos e XSS; gerar relatório com evidências linha a linha e issues prontas para o GitHub.
- **Uploads e arquivos:** corrigir validação de arquivos, permissões, tamanho, tipo, conteúdo e armazenamento.
- **Banco de dados:** revisar consultas, migrations, integridade, transações, índices e consistência dos dados.
- **Pagamentos e webhooks:** validar preços no servidor, assinaturas, eventos e estados de pagamento.
- **Aplicações com IA:** reduzir riscos de prompt injection, exposição de dados e uso indevido de ferramentas e agentes.
- **Dependências e cadeia de suprimentos:** identificar pacotes, scripts, bibliotecas e alterações potencialmente maliciosas.
- **Código externo:** revisar contribuições, pull requests, automações e workflows antes de incorporá-los.
- **Testes e qualidade:** criar ou corrigir testes unitários, integração, contrato e E2E; executar lint, typecheck e build quando disponíveis.
- **Performance e escalabilidade:** identificar consultas lentas, gargalos, consumo excessivo e ausência de limites.
- **UX/UI e acessibilidade:** melhorar fluxos, formulários, mensagens, responsividade, navegação por teclado e acessibilidade.
- **Privacidade e LGPD:** identificar exposição excessiva, coleta desnecessária, retenção inadequada e falhas no tratamento de dados pessoais.
- **Logs e observabilidade:** melhorar registros, métricas e alertas sem expor segredos ou dados sensíveis.
- **Resiliência e recuperação:** revisar timeouts, retries, tratamento de falhas, backups e procedimentos de restauração.
- **CI/CD e produção:** revisar pipelines, permissões, configurações, artefatos, publicação e mecanismos de rollback.
- **Documentação:** atualizar instruções, exemplos, contratos e documentação técnica após mudanças.

## Verificação obrigatória em toda tarefa

A DevExcellence exige que o agente faça uma **auditoria integral do projeto antes e depois de cada tarefa de desenvolvimento**, não apenas nos arquivos alterados. A matriz reúne 20 checklists que cobrem segurança, APIs, banco de dados, qualidade, testes, UX/UI, privacidade, infraestrutura, entrega e demais áreas do projeto.

Cada verificação deve ser registrada como **Pass**, **Fail**, **Not verified**, **Blocked** ou **Not applicable**. O agente deve explicar limitações e itens não aplicáveis. O que não foi verificado não pode ser apresentado como aprovado.

Consulte o [protocolo de auditoria integral](skills/devexcellence/checklists/FULL-AUDIT.md).

## Instalação

É necessário ter Node.js, acesso ao repositório e um agente de programação compatível com o padrão Agent Skills.

**Instalação no projeto atual** — execute na pasta do projeto:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence
```

Sem `--global`, o Skills CLI instala no projeto atual. Para instalação global, disponível nos projetos do usuário, o CLI exige a opção `--global`:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence --global
```

O comando padrão permite selecionar agentes compatíveis. A escolha interativa entre instalação Project e Global em um único comando depende de um instalador próprio; essa experiência ainda não está implementada.

Consulte a [lista atualizada de agentes suportados](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).

## Como usar

1. Instale a skill no agente compatível.
2. Abra o projeto em uma nova sessão.
3. Peça o que deseja fazer em linguagem natural.

Exemplo: “Analise meu projeto, identifique os problemas e corrija o que for possível com segurança”.

A ativação automática depende dos recursos e das regras do agente. Alguns ambientes podem exigir invocação explícita.

## Limites e segurança

- A Skill fornece instruções; a execução depende das ferramentas, permissões e acessos do agente.
- Não promete risco zero nem substitui revisão humana de mudanças críticas.
- Não executa testes, scanners, alterações ou deploy sem os recursos e as permissões necessários.
- Não deve remover rotas, dados ou contratos externos quando o uso não estiver comprovadamente obsoleto.
- Achados críticos devem ser tratados antes de recomendar publicação ou implantação.
- Verificações não executadas devem ser informadas como pendentes, nunca como aprovadas.

## Documentação

- [Instruções principais da Skill](skills/devexcellence/SKILL.md)
- [Auditoria integral](skills/devexcellence/checklists/FULL-AUDIT.md)
- [Auditoria de segurança stack-aware e PDF](skills/devexcellence/references/SECURITY-AUDIT-PDF.md)
- [Checklists de segurança](skills/devexcellence/checklists/)
- [Padrão de qualidade](docs/QUALITY-STANDARD.md)
- [Instalação](docs/INSTALLATION.md)
- [Ativação automática](docs/AUTO-ACTIVATION.md)
- [Como contribuir](CONTRIBUTING.md)
- [Política de segurança](SECURITY.md)
- [Histórico de alterações](CHANGELOG.md)

## Licença

O projeto utiliza a **PolyForm Noncommercial License 1.0.0**. Uso, modificação e distribuição são permitidos nos termos da licença para finalidades não comerciais. O uso comercial não está autorizado por essa licença. Leia [LICENSE](LICENSE).
