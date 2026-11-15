# Ativação automática da DevExcellence

## Comportamento esperado

A pessoa instala a DevExcellence no agente de programação que já utiliza. Depois, abre um projeto e conversa normalmente: pede para entender o código, criar uma funcionalidade, corrigir um erro, testar ou melhorar a aplicação.

A skill foi escrita para o padrão Agent Skills. Seu `SKILL.md` contém a descrição e as instruções que agentes compatíveis podem carregar. O objetivo é que a IA reconheça pedidos de desenvolvimento pelo contexto e não exija que a pessoa saiba o nome da skill ou escreva comandos especiais.

## Como o agente identifica a skill

1. O campo `name` identifica a skill.
2. O campo `description` do cabeçalho YAML explica em quais situações ela deve ser considerada.
3. Quando o agente decide usar a skill, ele carrega as instruções do corpo de `SKILL.md` e os arquivos de referência necessários.
4. `skills/devexcellence/agents/openai.yaml` contém metadados adicionais para clientes OpenAI/Codex que reconhecem esse formato. Esse arquivo não substitui o `SKILL.md` nem é um requisito universal para outros agentes.

A descrição é a parte central da descoberta implícita no padrão, mas a decisão final pertence ao agente hospedeiro.

## Exemplos de pedidos

Em um workspace de software, estes pedidos devem corresponder ao propósito da DevExcellence quando o agente oferece seleção implícita:

- “Oi, me ajude a entender este projeto e por onde começar.”
- “Quero criar uma tela de cadastro.”
- “Corrija o erro que aparece quando tento salvar.”
- “Melhore o visual desta página sem quebrar as funções.”
- “Adicione testes para esta funcionalidade.”
- “Revise esta alteração antes de eu publicar.”

Pedidos sem relação com desenvolvimento de software não devem acionar a skill apenas porque ela está instalada.

## Teste após a instalação

1. Confira a instalação com `npx skills list`.
2. Feche e abra uma nova sessão do agente, se necessário.
3. Abra o projeto em que a skill foi instalada (para Project).
4. Envie um pedido claramente relacionado ao desenvolvimento.
5. Consulte a lista, os registros ou a interface de skills do próprio agente para confirmar se ela foi carregada.

Para conferir o mecanismo de instalação e os agentes reconhecidos pelo Skills CLI, consulte a [lista oficial de agentes](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) e a [referência de comandos](https://github.com/vercel-labs/skills/blob/main/docs/commands.md).

## O que é portátil e o que depende do agente

**Portátil:** nome, descrição e instruções principais em `SKILL.md`; referências e recursos incluídos na pasta da skill.

**Específico do agente:** diretório de instalação, interface para listar ou invocar skills, política de seleção implícita, momento de recarregar a lista e permissões de ferramentas.

Codex e ChatGPT podem selecionar skills implicitamente com base na descrição. Claude Code e outros agentes compatíveis também têm seus próprios mecanismos de descoberta e carregamento. Não se deve presumir que a experiência, os comandos ou os diretórios sejam idênticos em todas as ferramentas.

## Limite importante

Instalar a DevExcellence em um agente compatível não garante que qualquer mensagem vá carregá-la automaticamente. O host e o modelo decidem quando uma skill é relevante; alguns ambientes podem exigir uma invocação explícita ou uma configuração adicional. A DevExcellence não roda em segundo plano e não substitui o agente de IA.

## Referências

- [Agent Skills — especificação e visão geral](https://agentskills.io/home)
- [Skills CLI — agentes suportados](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- [Skills CLI — comandos e opções](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)
- [OpenAI — Build skills](https://learn.chatgpt.com/docs/build-skills)
- [Claude Code — Skills](https://code.claude.com/docs/en/skills)
- [VS Code — Agent Skills](https://code.visualstudio.com/docs/agent-customization/agent-skills)
