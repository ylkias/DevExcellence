# Como instalar a DevExcellence

Este guia orienta a instalação na sua ferramenta de programação com IA. O instalador pode ajudar a escolher a ferramenta e o local de instalação.

## Antes de começar

Você precisa ter:

- Uma ferramenta de programação com IA que aceite Agent Skills.
- Node.js instalado para executar `npx`. A versão atual do Skills CLI requer Node.js 22.20 ou superior.
- Acesso de leitura ao GitHub enquanto este repositório estiver privado.

A DevExcellence não instala uma ferramenta de IA para você. Ela adiciona instruções à ferramenta que você já utiliza.

## Instalação guiada

Abra o terminal. Para uma instalação por projeto, execute o comando dentro da pasta principal do projeto. Para uma instalação global, pode executar em qualquer pasta.

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence
```

Não acrescente `--agent`, `--global` ou `--yes` quando quiser usar a seleção interativa.

### Etapa 1 — escolher a ferramenta

O Skills CLI identifica as ferramentas de programação instaladas. Quando houver mais de uma opção ou nenhuma detecção, ele apresenta uma seleção.

Escolha o agente que você realmente utiliza. Exemplos:

- Claude Code — selecione **Claude Code**, identificador `claude-code`.
- Codex — selecione **Codex**, identificador `codex`.
- Cursor — selecione **Cursor**, identificador `cursor`.
- Eve — selecione **Eve**, identificador `eve`.
- PromptScript — selecione **PromptScript**, identificador `promptscript`.

Se somente um agente compatível for detectado, o instalador pode selecioná-lo automaticamente. Isso evita perguntar algo cuja resposta já foi identificada. Você pode direcionar a instalação a um agente específico usando `--agent`.

**Para Claude Code:** escolha Claude Code, não apenas o site claude.ai. A instalação desta página é para Claude Code no terminal, VS Code, JetBrains ou aplicativo Desktop que utilize o ambiente local de Claude Code.

### Etapa 2 — escolher onde instalar

Para os agentes que aceitam os dois escopos, o Skills CLI apresenta a escolha:

| Opção | O que significa | Onde instala no Claude Code |
|---|---|---|
| **Project** | Disponível somente no projeto atual. Pode ser compartilhada com a equipe pelo Git. | `.claude/skills/devexcellence/` |
| **Global** | Disponível nos projetos do seu usuário neste computador. Não precisa ser repetida em cada projeto. | `~/.claude/skills/devexcellence/` |

A escolha Project é adequada quando você quer testar a skill em um projeto ou compartilhá-la com aquela equipe. Escolha Global quando deseja utilizá-la em vários projetos pessoais.

Eve e PromptScript aceitam somente instalação por projeto. Para eles, não há opção global; a instalação fica no projeto atual.

### Etapa 3 — método de instalação

Se o instalador perguntar como instalar:

- **Symlink:** opção recomendada; mantém uma cópia de referência e cria links para os agentes.
- **Copy:** cria cópias independentes. Use se symlinks não funcionarem no seu ambiente.

## Comando específico para Claude Code

Se você já sabe que usará Claude Code, pode direcionar o agente e ainda receber a pergunta sobre o escopo:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence --agent claude-code
```

Sem `--global` e sem `--yes`, o Skills CLI mantém a seleção de escopo. Para instalações não interativas, use o comando acima com `--global` para Global ou sem essa opção para Project, junto com `--yes`.

### Locais corretos no Claude Code

Claude Code procura skills nestes caminhos:

- **Project:** `.claude/skills/devexcellence/SKILL.md`, dentro do repositório.
- **Global:** `~/.claude/skills/devexcellence/SKILL.md`, dentro da pasta pessoal do usuário.

No Windows, `~` representa sua pasta de usuário, normalmente `C:\Users\<seu-usuario>`.

## Depois da instalação

1. Feche a sessão atual e inicie uma nova sessão na ferramenta escolhida.
2. Se escolheu Project, abra a ferramenta a partir da pasta do projeto onde instalou a skill.
3. Peça algo relacionado ao projeto com suas próprias palavras.

Exemplo: “Oi, analise este projeto e me ajude a identificar por onde devemos começar”.

A skill deve poder ser selecionada automaticamente quando o pedido corresponder à sua descrição. Para testar a descoberta no Claude Code, você também pode digitar `/devexcellence` em uma sessão nova. Isso é um teste de diagnóstico, não uma exigência para o uso normal.

## Como confirmar a instalação no Claude Code

No terminal, execute:

```bash
npx skills list -a claude-code
```

No PowerShell, verifique o arquivo conforme o escopo escolhido.

**Project**, executado na pasta principal do projeto:

```powershell
Test-Path ".claude\skills\devexcellence\SKILL.md"
```

**Global:**

```powershell
Test-Path "$HOME\.claude\skills\devexcellence\SKILL.md"
```

O resultado esperado é `True`.

No Claude Code, uma nova sessão deve listar a skill ao digitar `/` e procurar por `devexcellence`. Também é possível executar `/doctor` para verificar a configuração da instalação do Claude Code.

## Problemas comuns no Claude Code

**A skill aparece no Skills CLI, mas não no Claude Code**

- Confira se escolheu Claude Code (`claude-code`), não outro agente.
- Confira se o arquivo está no caminho correto para Project ou Global.
- Se escolheu Project, abra o Claude Code a partir da raiz do projeto ou de uma subpasta dele.
- Inicie uma nova sessão para atualizar a lista de skills.
- Se escolheu Copy, execute novamente a instalação para sincronizar uma atualização; se necessário, teste o modo `--copy` explicitamente.

**A skill foi instalada em outra ferramenta**

Execute novamente a instalação e escolha Claude Code. Se desejar direcionar a instalação:

```bash
npx skills add https://github.com/ylkias/DevExcellence --skill devexcellence --agent claude-code
```

**Eve ou PromptScript aparecem sem opção Global**

Isso é esperado. Esses agentes aceitam somente instalação por projeto.

**O comando `npx` não é reconhecido**

Instale Node.js 22.20 ou superior e abra um novo terminal.

**O GitHub informa que não tenho acesso ao repositório**

Enquanto o repositório estiver privado, sua conta precisa ter permissão de leitura e autenticação configurada. Depois que ele for público, o acesso ao conteúdo não dependerá de convite.

## Atualização

Execute novamente o comando de instalação para atualizar a skill. Selecione os mesmos agentes e o mesmo escopo utilizados anteriormente.

## Para mantenedores

O repositório também possui um CLI opcional para verificações e automações de manutenção. Ele não é necessário para instalar ou usar a skill. Consulte [CLI.md](CLI.md) somente se você for trabalhar na manutenção do próprio DevExcellence.
