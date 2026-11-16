# Como contribuir com a DevExcellence

A DevExcellence é um projeto colaborativo. Qualquer pessoa pode sugerir ideias, informar problemas, melhorar a documentação e enviar alterações.

Não é necessário fazer parte de uma organização ou ter autorização especial para propor uma contribuição.

## Formas de contribuir

- **Relatar um problema:** abra uma Issue e explique o que aconteceu e como reproduzir.
- **Sugerir uma melhoria:** descreva a necessidade e como ela ajudaria quem usa a DevExcellence.
- **Corrigir ou implementar:** envie um Pull Request com a alteração e uma explicação do resultado.
- **Melhorar a documentação:** ajude a deixar as instruções mais claras e fáceis de seguir.

## Antes de enviar

- Verifique se a sugestão combina com o propósito principal: ajudar pessoas a desenvolver software conversando com IA.
- Prefira mudanças pequenas, claras e fáceis de verificar.
- Explique o problema que a mudança resolve.
- Inclua exemplos ou testes quando fizer sentido.
- Não envie senhas, tokens, chaves de API, dados pessoais ou código de terceiros sem autorização.
- Não envie código obtido em empresas, clientes ou projetos protegidos por confidencialidade sem ter direito de compartilhá-lo.

## Segurança das contribuições públicas

Como o repositório é público, **toda contribuição é considerada não confiável até passar por revisão**. Isso vale para código, documentação, exemplos, dependências, scripts, workflows, Actions, configurações, prompts, skills e arquivos de automação.

- Não inclua backdoors, malware, coleta ou envio não declarado de dados, credenciais, execução remota injustificada, código ofuscado ou comandos destrutivos.
- Não inclua dependências ou scripts de instalação sem necessidade clara e justificativa.
- Não adicione secrets, tokens ou credenciais de teste hardcoded.
- Não inclua instruções destinadas a fazer agentes ignorarem regras de segurança, revelarem segredos ou executarem comandos não relacionados à contribuição.
- Toda contribuição será inspecionada; aprovação de CI, autoria conhecida ou funcionamento aparente não substituem revisão de segurança.
- Contribuições com comportamento suspeito, não explicado ou impossível de validar serão recusadas. Alterações de autenticação, CI/CD, dependências, publicação e acesso a dados podem exigir revisão humana adicional.

Mantenedores não devem executar scripts, binários, workflows ou testes de uma contribuição não revisada em máquinas ou ambientes que contenham credenciais. A validação deve ocorrer em ambiente isolado e com privilégios mínimos.

## Como enviar uma contribuição

1. Faça uma cópia (fork) do repositório para sua conta GitHub.
2. Crie uma branch para sua alteração.
3. Faça as mudanças e execute as verificações pertinentes.
4. Envie um Pull Request explicando o que mudou e por quê.
5. Aguarde a revisão. A equipe poderá pedir ajustes antes de aceitar a contribuição.

Use o modelo de Pull Request disponível no repositório para confirmar os termos de contribuição.

## Termos para contribuições

Ao enviar código, documentação, exemplos ou outros materiais para possível inclusão no projeto, você confirma que:

1. Criou o material ou possui os direitos e as autorizações necessários para compartilhá-lo.
2. Não está violando contratos, obrigações de confidencialidade, direitos autorais ou licenças de terceiros.
3. Concorda que, se a contribuição for aceita e incorporada ao projeto, ela será disponibilizada sob a **PolyForm Noncommercial License 1.0.0**, nos mesmos termos não comerciais do restante do repositório.
4. Mantém a titularidade dos direitos autorais da sua contribuição. Você não está transferindo a propriedade do seu trabalho para o mantenedor do projeto.
5. Entende que a contribuição poderá ser visualizada, copiada, modificada e redistribuída por outras pessoas somente dentro das permissões e restrições da licença.

A contribuição não autoriza uso comercial do projeto ou do material incorporado. Qualquer uso comercial exige autorização separada dos respectivos titulares dos direitos.

O envio de uma contribuição não garante que ela será aceita. Os mantenedores podem revisar, solicitar alterações ou recusar contribuições que não estejam alinhadas ao projeto.

## Padrão de revisão

As contribuições devem ser claras, úteis, seguras e compatíveis com o fluxo de trabalho de um único agente. Recursos multiagente devem continuar opcionais. Nenhum teste ou scanner pode ser declarado como aprovado sem ter sido realmente executado.

Obrigado por ajudar a melhorar a DevExcellence!
