# Como instalar a DevExcellence

A DevExcellence é uma skill portátil: ela contém instruções de trabalho em um arquivo `SKILL.md`. Você pode instalá-la em diferentes agentes de programação com IA que aceitem o padrão Agent Skills.

## Antes de começar

- Tenha um agente de programação com IA compatível com Agent Skills.
- Tenha Node.js 22.20 ou superior para executar a versão atual do Skills CLI.
- Enquanto o repositório estiver privado, tenha acesso de leitura ao GitHub e autenticação configurada.

A DevExcellence não instala um modelo ou agente de IA. Ela adiciona instruções ao agente que você já usa.

## 1. Escolha onde instalar

### Project — somente neste projeto

Abra o terminal na pasta principal do projeto e execute:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence
```

Esse é o padrão. A skill fica associada ao projeto atual e pode ser compartilhada com a equipe pelo Git, conforme o local usado pelo agente.

### Global — disponível nos seus projetos

Para instalar no escopo do seu usuário, disponível em diferentes projetos, execute:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence --global
```

O Skills CLI não precisa de um comando diferente para cada ferramenta: ele instala os arquivos nos diretórios reconhecidos pelo agente selecionado.

## 2. Escolha seu agente de IA

Na instalação interativa, escolha o agente ou os agentes em que deseja disponibilizar a DevExcellence. Não use `--agent` quando quiser selecionar a ferramenta durante a instalação.

Exemplos de agentes suportados incluem:

- Claude Code (`claude-code`)
- Codex (`codex`)
- Cursor (`cursor`)
- GitHub Copilot (`github-copilot`)
- Gemini CLI (`gemini-cli`)
- OpenCode (`opencode`)
- Windsurf (`windsurf`)
- Cline (`cline`)

A relação completa e atualizada está na [documentação oficial de agentes do Skills CLI](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). Nem todo agente oferece os mesmos recursos ou os dois escopos de instalação.

Se aparecer a opção de método:

- **Symlink:** recomendado; mantém uma cópia de referência e cria links para o agente.
- **Copy:** cria cópias independentes. Use quando symlinks não forem suportados ou adequados.

## 3. Comece a conversar

1. Inicie uma nova sessão do agente depois da instalação.
2. Abra o projeto em que deseja trabalhar (especialmente se escolheu Project).
3. Faça um pedido normal, em linguagem natural.

Exemplo: “Quero evoluir este projeto. Entenda a estrutura atual e me ajude a implementar uma tela de cadastro”.

Não é necessário mencionar a DevExcellence nem escrever um prompt especial. Quando o agente oferece ativação implícita, ele pode selecionar a skill com base na descrição do `SKILL.md`.

## 4. Confirmar a instalação

Para listar as skills instaladas:

```bash
npx skills list
```

Para filtrar por um agente específico, use o identificador correspondente. Por exemplo:

```bash
npx skills list --agent codex
```

Os diretórios variam por agente. Consulte a [lista oficial de agentes suportados](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) para ver o caminho de instalação de cada um. Não copie manualmente a skill para o diretório de outra ferramenta sem conferir a documentação dela.

## Problemas comuns

**A skill aparece no Skills CLI, mas o agente não a carrega**

- Confirme se selecionou o agente que está realmente utilizando.
- Confirme se instalou no escopo correto: Project para o projeto atual ou Global para o usuário.
- Inicie uma nova sessão e abra o workspace correto.
- Consulte o mecanismo de skills da ferramenta: alguns agentes mostram uma lista de skills disponíveis ou oferecem invocação explícita.

**A skill foi instalada, mas não é ativada automaticamente**

A instalação torna as instruções disponíveis, mas não obriga o agente a carregar a skill em toda mensagem. A seleção implícita depende do suporte e das regras do agente. Teste com um pedido claramente relacionado a desenvolvimento de software; quando necessário, use o mecanismo de invocação documentado pela ferramenta.

**O comando `npx` não é reconhecido**

Instale Node.js 22.20 ou superior e abra um novo terminal.

**O GitHub informa que não tenho acesso ao repositório**

Enquanto o repositório estiver privado, sua conta precisa ter permissão de leitura e autenticação Git configurada. Quando o repositório for público, qualquer pessoa poderá obter a skill sem convite ao repositório.

## Atualização

Use o Skills CLI para atualizar a skill instalada:

```bash
npx skills update devexcellence
```

Se houver mais de um escopo instalado, siga a seleção apresentada pelo CLI ou atualize o escopo desejado conforme a [referência de comandos](https://github.com/vercel-labs/skills/blob/main/docs/commands.md).

## Para mantenedores

O repositório também possui um CLI opcional para verificações e automações de manutenção. Ele não é necessário para instalar ou usar a skill. Consulte [CLI.md](CLI.md) somente se você for trabalhar na manutenção do próprio DevExcellence.
