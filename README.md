# DevExcellence

**Crie e melhore aplicações conversando com uma inteligência artificial.**

A DevExcellence ajuda ferramentas de programação com IA a transformar suas ideias em software. Você explica o que precisa em linguagem natural; a IA entende o projeto, implementa as mudanças, executa as verificações disponíveis e ajusta o que não funcionar.

**A proposta é simples: instalar uma vez e desenvolver conversando.**

## O que é a DevExcellence?

A DevExcellence é uma **skill**: um conjunto de instruções que uma ferramenta de programação com IA usa para trabalhar melhor no seu projeto.

Pense nela como um guia de trabalho para a IA. Ela orienta a ferramenta a entender o que você quer, respeitar o código que já existe, desenvolver em etapas e conferir o resultado.

A DevExcellence **não é um modelo de IA e não substitui** seu agente de programação. Ela complementa ferramentas compatíveis com o padrão Agent Skills, como Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode e outras.

## O que você pode fazer com ela?

Você pode pedir, por exemplo:

- "Crie um sistema simples para controlar minhas tarefas."
- "Adicione uma tela de login ao meu projeto."
- "Deixe esta página mais bonita e adaptada para celular."
- "O botão salvar não funciona. Encontre e corrija o problema."
- "Adicione um relatório com filtros por período."
- "Explique como executar o projeto no meu computador."

A DevExcellence orienta a IA a entender o projeto, implementar o que foi pedido, testar o que estiver ao alcance das ferramentas e explicar o que foi feito. Também ajuda a manter o padrão de qualidade nas próximas alterações, respeitando a arquitetura, o visual, os testes, a segurança e as convenções já existentes.

## Quais problemas a DevExcellence ajuda a resolver?

A DevExcellence orienta o agente de IA a identificar, corrigir e prevenir problemas como:

- **Desenvolvimento:** bugs, código duplicado, funcionalidades incompletas e regressões.
- **Resíduos de Vibe Coding:** endpoints temporários, chaves hardcoded, credenciais de teste e atalhos inseguros.
- **Segurança:** falhas de autenticação, permissões, exposição de dados e vulnerabilidades comuns.
- **APIs e banco de dados:** rotas desprotegidas, validação insuficiente, consultas inseguras e falhas de isolamento entre empresas.
- **Testes e confiabilidade:** testes frágeis, falta de cobertura, erros não tratados e problemas de build.
- **UX/UI:** interfaces confusas, problemas de responsividade, acessibilidade e fluxos incompletos.
- **Código externo:** dependências suspeitas, backdoors, malware e alterações maliciosas em código ou CI/CD.

A Skill executa uma auditoria completa do projeto em cada tarefa de desenvolvimento, revisando todos os domínios de qualidade e segurança. Itens inexistentes na arquitetura são justificados como não aplicáveis; verificações sem ferramenta ou acesso são informadas como pendentes.

Consulte os checklists de [Segurança](skills/devexcellence/checklists/SECURITY.md), [APIs](skills/devexcellence/checklists/API.md), [Higiene de desenvolvimento](skills/devexcellence/checklists/DEVELOPMENT-ARTIFACTS.md), [Confiança zero](skills/devexcellence/checklists/TRUST-BOUNDARIES.md) e [Cadeia de suprimentos](skills/devexcellence/checklists/SUPPLY-CHAIN.md).

## Como instalar

Você pode usar a DevExcellence em diferentes agentes de programação com IA, desde que eles aceitem o padrão Agent Skills. O Skills CLI instala a mesma skill no local reconhecido por cada ferramenta.

É necessário ter o Node.js 22.20 ou superior para usar a versão atual do Skills CLI.

### Instalar neste projeto (recomendado para começar)

Abra o terminal na pasta principal do projeto e execute:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence
```

Durante a instalação, selecione o agente ou os agentes de IA que você utiliza. Não informe `--agent` quando quiser escolher entre as ferramentas disponíveis.

### Instalar para todos os seus projetos

Para disponibilizar a DevExcellence globalmente no seu usuário, execute:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence --global
```

**A diferença:** sem `--global`, a instalação fica no projeto atual (**Project**, padrão). Com `--global`, fica disponível nos projetos do seu usuário (**Global**). O local exato dos arquivos varia conforme o agente; o Skills CLI cuida desse destino.

### Ferramentas compatíveis

Entre os agentes suportados estão Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode, Windsurf, Cline e diversos outros. A lista muda conforme o Skills CLI evolui; consulte a [lista oficial de agentes suportados](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).

Se o instalador perguntar o método, escolha **Symlink** (recomendado). Use **Copy** somente quando links simbólicos não forem adequados ao seu ambiente.

### Comece a conversar

Depois da instalação, inicie uma nova sessão no agente escolhido e abra o projeto. Faça um pedido normal, por exemplo: “Analise este projeto e me ajude a entender por onde podemos começar”.

Você não precisa mencionar DevExcellence, digitar um comando especial ou aprender prompts. Em agentes com ativação implícita, a IA usa a descrição da skill para decidir quando carregá-la.

**Importante:** a instalação é multiplataforma, mas a ativação automática depende dos recursos e das regras do agente. Uma ferramenta compatível pode disponibilizar a skill e ainda exigir invocação explícita em algumas situações. Veja o [guia de ativação automática](docs/AUTO-ACTIVATION.md) e o [guia de instalação](docs/INSTALLATION.md).

## O que a DevExcellence faz durante o desenvolvimento?

1. Entende o que você quer construir ou corrigir.
2. Analisa as partes relevantes do projeto.
3. Faz a alteração necessária, aproveitando o que já existe.
4. Executa a aplicação ou os testes disponíveis, quando a ferramenta permite.
5. Corrige os problemas encontrados e explica o resultado.

Ela procura fazer mudanças pequenas e úteis, sem complicar tarefas simples. Para assuntos importantes, como login, permissões, dados pessoais e pagamentos, orienta a IA a tomar cuidados adicionais.

## O que ela não faz?

- Não fornece, por conta própria, um modelo de inteligência artificial.
- Não substitui sua ferramenta de programação com IA.
- Não garante que todo código esteja livre de erros ou pronto para produção.
- Não executa testes, publica sistemas ou acessa serviços sem que a ferramenta utilizada tenha os recursos e as permissões necessários.

## Perguntas frequentes

**Preciso saber programar?**

Não é necessário conhecer os comandos ou a estrutura interna da DevExcellence. Você pode explicar o resultado desejado com palavras simples. A ferramenta de IA usada continua tendo os limites e as capacidades dela.

**O que é uma skill?**

É um conjunto de instruções que uma ferramenta de IA pode carregar para seguir uma forma de trabalho. Neste projeto, essas instruções ajudam a IA durante o desenvolvimento de software.

**O que é Eve?**

Eve é uma das ferramentas de IA para programação que pode usar skills. Ela não faz parte da DevExcellence e você não precisa instalar Eve para usar este projeto. Para Eve, a instalação da DevExcellence é feita dentro de cada projeto.

**Preciso usar Eve ou PromptScript?**

Não. Eles são apenas duas das opções. Você pode usar outras ferramentas de programação com IA que aceitem esse tipo de instrução adicional (skill).

**Posso usar a DevExcellence gratuitamente?**

Sim. A licença permite utilizar, estudar, modificar e compartilhar o projeto para fins não comerciais.

**Posso vender a DevExcellence ou usá-la comercialmente?**

Não. A licença não permite vender, oferecer como serviço pago ou incorporar o projeto em produtos e serviços comerciais sem autorização específica do titular dos direitos. Em caso de dúvida sobre uma situação concreta, peça autorização antes de usar.

**Posso modificar e compartilhar minha versão?**

Sim, desde que o uso e a distribuição continuem dentro das condições não comerciais da licença e que o aviso de licença seja mantido.

**Posso contribuir com o projeto?**

Sim. Qualquer pessoa pode sugerir melhorias, relatar problemas e enviar alterações por meio de Pull Requests. As contribuições aceitas serão distribuídas sob a mesma licença não comercial. Você mantém os direitos autorais do que criou e confirma que tem autorização para enviar o conteúdo.

**A DevExcellence é open source?**

O código fica disponível para consulta, estudo, modificação e compartilhamento não comercial. Como a licença restringe uso comercial, o projeto é *source-available* (código-fonte disponível), mas não é open source no sentido tradicional das definições da OSI.

## Para quem quer conhecer os detalhes técnicos

O uso normal não exige conhecer a estrutura interna. Quem quiser entender o funcionamento pode consultar:

- [Como funciona o Vibe Coding](docs/VIBECODING.md)
- [Como a qualidade é mantida](docs/QUALITY-STANDARD.md)
- [Guia de instalação](docs/INSTALLATION.md)
- [Ativação automática](docs/AUTO-ACTIVATION.md)
- [Histórico de alterações](CHANGELOG.md)
- [Como contribuir](CONTRIBUTING.md)
- [Política de segurança](SECURITY.md)

## Licença e uso

Este projeto é disponibilizado sob a **PolyForm Noncommercial License 1.0.0**. Ela permite uso, estudo, modificação e distribuição para fins não comerciais. O uso comercial não está autorizado por esta licença.

Leia o texto completo em [LICENSE](LICENSE) ou no [site oficial da PolyForm](https://polyformproject.org/licenses/noncommercial/1.0.0).
