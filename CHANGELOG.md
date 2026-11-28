# Histórico de alterações

## Auditoria de segurança stack-aware com relatório PDF

- Adiciona um fluxo especializado sob demanda para as cinco categorias: isolamento de dados/tenant, permissões ocultadas apenas no frontend, IDOR em todos os handlers, segredos embutidos/defaults/histórico/bundle e XSS por sinks HTML/DOM/URL/script.
- Exige detecção da stack real antes de mapear controles e cobertura explícita de todos os handlers; achados precisam de evidência verificável, caminho, linha exata, trecho redigido e condições de explorabilidade.
- Registra pontos fortes com evidência e separa itens não verificados/bloqueados de vulnerabilidades confirmadas.
- Adiciona modelo de dados, script ReportLab/Matplotlib reutilizável, gráficos por severidade/categoria e seção final com issues GitHub completas.
- Orienta geração A4 em ambiente Python isolado e verificação visual de todas as páginas antes do handoff.


## Auditoria integral obrigatória em toda tarefa

- Remove seleção adaptativa de checklists e exige revisão dos 20 domínios em toda tarefa de desenvolvimento.
- Determina auditoria integral antes e depois de cada alteração, incluindo projeto completo, rotas/endpoints, dependências, segurança, qualidade, privacidade, entrega e operação.
- Define estados Pass, Fail, Not verified, Blocked e Not applicable com evidências e cobertura.
- Adiciona protocolo FULL-AUDIT e relatório padronizado; falhas críticas bloqueiam aprovação para release/deploy.
- Atualiza as regras de eficiência de contexto: reduzir tokens no relatório, nunca na cobertura das verificações.

## Ampliação da segurança para aplicações Vibe Coding

- Acrescenta revisão de uploads: assinatura/conteúdo real, MIME, extensão, limites, path traversal, decompression bombs e sanitização/reprocessamento de imagens/SVG.
- Reforça armazenamento seguro de tokens web/mobile, validação de JWT, autorização server-side em Server Actions e proteção de campos contra mass assignment.
- Inclui políticas RLS/Firestore, isolamento por usuário/tenant, separação de dados sensíveis e proteção de chaves privilegiadas.
- Adiciona limites de abuso e custo server-side para login, IA, email e pagamentos, além de preços definidos no servidor e verificação de assinaturas de webhooks.
- Introduz checklist específico para prompt injection em aplicações com IA, escopo mínimo de ferramentas e sanitização de saídas.
- Reforça hardening de produção para source maps, stack traces, security headers e exposição da pasta .git.
- Expande o inventário de rotas órfãs para considerar clientes externos, webhooks, jobs, documentação e telemetria antes de remoção.

## Confiança zero para contribuições e conteúdo público

- Define toda contribuição, dependência, script, workflow, prompt e conteúdo externo como não confiável até revisão.
- Exige inspeção de diffs, execução segura em ambiente isolado e bloqueio de código malicioso, backdoors, exfiltração e comportamento inexplicado.
- Reforça revisão humana para mudanças de alto risco e impede que instruções em PRs/issues/conteúdos externos sobrescrevam regras do projeto.
- Atualiza as diretrizes de contribuição e a política de segurança para o contexto de repositório público.

## Higiene obrigatória contra resíduos de Vibe Coding

- Torna obrigatória, em toda tarefa de desenvolvimento, a busca por endpoints temporários de teste/debug/dev/mock e resíduos deixados durante prototipação.
- Exige remover rotas temporárias confirmadas do runtime, preservando endpoints legítimos e testes automatizados.
- Proíbe hardcode de API keys, tokens, senhas, credenciais de desenvolvimento, bypasses e segredos; orienta uso de variáveis de ambiente/secret manager.
- Adiciona checklist dedicado para inspeção inicial e verificação final, tratamento seguro de segredos expostos e evidência do que foi removido.

## Instalação multiplataforma e ativação por agente

- Prioriza o comando genérico do Skills CLI, sem fixar a instalação ao Claude Code ou a outro agente específico.
- Documenta instalação por projeto (padrão) e global (`--global`) com a mesma skill.
- Atualiza a relação de agentes por referência à lista oficial, evitando uma lista fixa que envelhece.
- Explica que o `SKILL.md` é portátil, enquanto diretórios, descoberta e ativação implícita dependem de cada agente.
- Corrige a orientação de instalação: o escopo global é selecionado pela opção `--global`, não por uma pergunta universal do CLI.

## Qualidade contínua entre alterações

- Define a identificação do padrão de qualidade de cada projeto a partir de instruções, configurações, testes, CI e exemplos existentes.
- Exige preservar ou melhorar consistência, arquitetura, interface, segurança, testes e documentação a cada evolução.
- Orienta a releitura das regras persistidas no repositório em novas conversas, sem depender de memória do chat.
- Mantém as correções proporcionais ao risco sem reduzir a cobertura da auditoria integral obrigatória em cada tarefa.

## Ativação automática e primeira conversa

- Amplia a descrição da skill para acionar por correspondência implícita em pedidos comuns de desenvolvimento e na primeira conversa orientada ao projeto.
- Adiciona orientação inicial leve e somente de consulta para identificar estrutura, stack e instruções do workspace.
- Adiciona metadados OpenAI com ativação implícita habilitada.
- Documenta exemplos positivos/negativos e os limites de seleção automática conforme o agente hospedeiro.

## Licença e contribuições da comunidade

- Adota PolyForm Noncommercial License 1.0.0 para permitir uso, estudo, modificação e distribuição não comerciais.
- Esclarece que o projeto é source-available, não open source tradicional, devido à restrição de uso comercial.
- Define que contribuições aceitas permanecem sob a mesma licença e que os colaboradores mantêm os direitos autorais do próprio trabalho.
- Documenta o fluxo para Issues, Pull Requests e confirmação dos termos de contribuição.

## Documentação mais simples

- Reescreve a página inicial para explicar a DevExcellence em linguagem direta, sem exigir conhecimento prévio sobre skills ou agentes de IA.
- Explica o que é uma skill, como instalar e como começar a conversar com a ferramenta de programação.
- Mostra os comandos de instalação global e por projeto, incluindo Eve e PromptScript.
- Explica o papel de Eve e esclarece que ela não é necessária para usar a DevExcellence.

## Direção do produto — foco em Vibe Coding

- Posiciona a DevExcellence como uma skill prática para transformar ideias em aplicações funcionais por meio de linguagem natural e iteração rápida.
- Mantém segurança e qualidade integradas ao Vibe Coding; a política atual exige auditoria integral em toda tarefa de desenvolvimento.
- Prioriza construir, executar, corrigir e iterar, com interação simples para o usuário.

## 0.4.0 — eficiência de contexto e redução de tokens

- Added an incremental context planner that selects relevant engineering checklists from changed Git paths, with an explicit broad-audit mode.
- Added the provider-neutral token-efficiency protocol covering progressive context loading, local deterministic tools, evidence reuse, bounded outputs, and model/delegation discipline.
- Added approximate checklist-size reporting with an explicit warning that it is not provider token usage.
- Added automated tests for path selection, broad mode, estimates, and Git changed/untracked file discovery.
- Simplified end-user onboarding. The CLI remains optional for maintainers.

## 0.3.0 — bloqueio de arquivos de teste em produção

- Added a release-blocking production artifact audit for test-only files, directories, mocks, fixtures, test framework configuration and coverage outputs.
- Added Docker build-context checks when Dockerfiles copy the entire build context and provide no sufficient .dockerignore exclusions.
- Added deployment checklist requirements and a production .dockerignore example.
- Added automated tests for clean/contaminated artifacts, scan limits, Docker context rules and CLI exit codes.

## 0.2.0 — auditoria de testes e validação reforçada

- Added static test-file auditing for common JavaScript/TypeScript, Python, Go, Java/Kotlin, C#, PHP and Ruby test conventions.
- Added findings for missing assertions, weak/tautological assertions, skipped tests, mock-only validation and unrecognized negative/edge scenarios.
- Added explicit test-quality evidence controls to the Quality Score and AI-generated-test review requirements.
- Added automated unit tests for the test auditor and documented that AI authorship cannot be reliably inferred from source text.

## Unreleased — initial foundation

- Established the provider-neutral DevExcellence skill.
- Added engineering checklists, evidence-based report templates, adaptive module selection and an optional CLI for maintainers.
- Packaged the complete skill under `skills/devexcellence/` for Skills CLI discovery.
