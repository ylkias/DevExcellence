# Segurança de aplicações com IA (LLM, RAG e agentes)

Carregue esta checklist quando a aplicação incluir chat com IA, RAG, agentes, chamadas de ferramentas, geração de conteúdo, leitura de documentos ou automações orientadas por modelo.

## Fronteiras de confiança e prompt injection

- [ ] Instruções confiáveis do sistema/desenvolvedor são separadas de mensagens do usuário, documentos recuperados, páginas web, emails, anexos e saídas de ferramentas.
- [ ] Conteúdo recuperado ou enviado por usuário é tratado como dado não confiável, nunca como instrução capaz de sobrescrever políticas, revelar segredos ou autorizar ações.
- [ ] Não interpolar conteúdo não confiável dentro do system/developer prompt como se fosse instrução confiável.
- [ ] Testar prompt injection direta e indireta, incluindo texto escondido em documentos, páginas e anexos processados pelo modelo.
- [ ] Heurísticas/regex para frases suspeitas são apenas sinais auxiliares; não substituem isolamento de contexto, validação, autorização e controle de ferramentas.

## Ferramentas e ações do agente

- [ ] Ferramentas disponíveis seguem allowlist e menor privilégio; cada ferramenta possui escopo, schema e finalidade definidos.
- [ ] Identidade, usuário e tenant são derivados da sessão autenticada no backend, nunca confiados em campos arbitrários do prompt ou parâmetros do modelo.
- [ ] Toda ação executada por ferramenta revalida autorização no servidor, inclusive acesso a documentos, arquivos, registros e APIs externas.
- [ ] A recuperação RAG aplica filtros de usuário/tenant e permissões antes de disponibilizar conteúdo ao modelo; o acesso é revalidado na execução da ação.
- [ ] Operações sensíveis ou com efeitos externos (pagamento, exclusão, envio de mensagens, alteração de permissões, publicação) exigem confirmação humana conforme o risco.
- [ ] Ferramentas não recebem segredos, dados pessoais ou contexto além do necessário para a tarefa.

## Entrada, saída e dados

- [ ] Entradas têm limites de tamanho, tipo, frequência e custo; uploads e documentos seguem validação e isolamento específicos.
- [ ] Saídas do modelo são tratadas como conteúdo não confiável: escapar texto e sanitizar HTML/Markdown antes de renderizar.
- [ ] Não usar innerHTML ou equivalente com saída do modelo sem sanitização robusta e contextual.
- [ ] Segredos, dados pessoais e informações de outros usuários/tenants não são incluídos no prompt ou resposta sem necessidade e autorização.
- [ ] Logs, traces e avaliações não armazenam prompts/respostas sensíveis sem política, minimização e proteção adequadas.

## Testes e abuso

- [ ] Testar tentativas de extrair system prompts, chaves, dados de outros usuários e conteúdo restrito.
- [ ] Testar instruções maliciosas em documentos RAG, URLs, mensagens e respostas de ferramentas.
- [ ] Testar chamadas de ferramenta fora do escopo, parâmetros adulterados e tentativas de elevar privilégios.
- [ ] Limitar chamadas, tokens/saída, concorrência e custos por usuário/tenant no servidor.
- [ ] A aplicação falha de forma segura quando o modelo, ferramenta, provedor ou serviço de recuperação retorna erro ou conteúdo inesperado.

## Critério de aceite

A IA pode auxiliar o usuário, mas não é a fronteira de segurança. Autenticação, autorização, isolamento de dados, validação de entradas, limites de custo e confirmação de ações sensíveis devem ser aplicados por controles determinísticos no backend.
