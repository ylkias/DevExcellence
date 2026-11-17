# DevExcellence

**Desenvolva software conversando com sua IA.**

A DevExcellence é uma skill que orienta agentes de programação com IA a entender, criar, corrigir, testar e melhorar projetos de software usando linguagem natural.

Você descreve o que precisa. O agente utiliza as instruções da skill para trabalhar respeitando a arquitetura, os padrões, a experiência do usuário e a segurança do projeto.

> A DevExcellence complementa o agente de IA; não é um modelo de IA, não funciona em segundo plano e não substitui as ferramentas do agente.

## O que ela ajuda a resolver

- **Desenvolvimento:** bugs, código duplicado, funcionalidades incompletas e regressões.
- **Resíduos de Vibe Coding:** rotas temporárias, credenciais de teste, chaves hardcoded e atalhos inseguros.
- **Segurança:** falhas de autenticação, autorização, exposição de dados e vulnerabilidades comuns.
- **APIs e dados:** endpoints desprotegidos, rotas órfãs, validação insuficiente e falhas de isolamento.
- **Qualidade:** testes ausentes ou frágeis, erros não tratados e falhas de build.
- **UX/UI:** interfaces confusas, problemas de responsividade e acessibilidade.
- **Código externo:** dependências suspeitas, backdoors, malware e alterações maliciosas em código ou CI/CD.

## Auditoria integral obrigatória

Em toda tarefa de desenvolvimento, a DevExcellence orienta o agente a verificar o projeto inteiro **antes e depois das alterações**. Não é uma auditoria seletiva por módulo.

A matriz possui **20 checklists**:

1. Backup e recuperação
2. Banco de dados
3. Entrega e CI/CD
4. Artefatos de desenvolvimento
5. Formatação e validação
6. UX do frontend
7. Integridade dos dados
8. Internacionalização
9. Observabilidade
10. Performance
11. Privacidade e LGPD
12. Quality Score
13. Qualidade e arquitetura
14. Resiliência
15. Segurança
16. Cadeia de suprimentos
17. Testes
18. Limites de confiança e contribuições externas
19. APIs e rotas
20. Aplicações com IA

Cada verificação recebe um estado: **Pass**, **Fail**, **Not verified**, **Blocked** ou **Not applicable**, com justificativa quando não for possível verificar ou quando não se aplicar. Ausência de evidência nunca significa aprovação. Consulte o protocolo em [FULL-AUDIT.md](skills/devexcellence/checklists/FULL-AUDIT.md).

## Instalação

Requer Node.js e um agente de programação compatível com o padrão Agent Skills. O repositório precisa estar acessível pela sua conta GitHub.

**No projeto atual** — execute na pasta do projeto:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence
```

O Skills CLI permite selecionar os agentes compatíveis. Sem a opção `--global`, a instalação é feita no projeto atual.

**Global** — para disponibilizar a skill nos projetos do usuário, o CLI exige a opção `--global`:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence --global
```

**Limite atual:** o comando padrão não oferece, por si só, uma pergunta interativa para escolher entre Project e Global. A escolha de escopo é feita pela opção `--global`. Um instalador próprio com essa pergunta ainda precisa ser implementado.

A lista de agentes e os diretórios reconhecidos podem mudar. Consulte a [documentação de agentes do Skills CLI](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).

## Como usar

1. Instale a skill no agente compatível.
2. Abra o projeto em uma nova sessão do agente.
3. Peça o que deseja fazer em linguagem natural.

Exemplo: “Analise este projeto, identifique os principais problemas e me ajude a corrigi-los”.

A ativação automática depende dos recursos e das regras do agente. Alguns ambientes podem exigir invocação explícita.

## Limites

- A skill orienta o agente; não executa verificações de forma independente.
- Testes, scanners, comandos e alterações só podem ser executados quando o agente tiver ferramentas, acesso e permissões.
- Verificações não executadas devem ser informadas como pendentes, nunca como aprovadas.
- Achados críticos devem bloquear a recomendação de publicação ou implantação até serem tratados.
- Nenhum agente ou scanner garante risco zero.

## Documentação

- [Instruções principais da Skill](skills/devexcellence/SKILL.md)
- [Matriz de auditoria integral](skills/devexcellence/checklists/FULL-AUDIT.md)
- [Padrão de qualidade](docs/QUALITY-STANDARD.md)
- [Instalação](docs/INSTALLATION.md)
- [Ativação automática](docs/AUTO-ACTIVATION.md)
- [Como contribuir](CONTRIBUTING.md)
- [Política de segurança](SECURITY.md)
- [Histórico de alterações](CHANGELOG.md)

## Licença

O projeto utiliza a **PolyForm Noncommercial License 1.0.0**. O uso, a modificação e a distribuição são permitidos nos termos da licença para finalidades não comerciais. O uso comercial não está autorizado por essa licença. Leia [LICENSE](LICENSE).
