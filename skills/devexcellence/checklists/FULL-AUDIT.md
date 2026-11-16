# FULL-AUDIT — protocolo obrigatório de auditoria integral

Este documento substitui a antiga seleção adaptativa de módulos. **A DevExcellence não escolhe um subconjunto de checklists. Todos os domínios abaixo devem ser revisados em toda tarefa de desenvolvimento.**

## Regra operacional

1. No início de cada tarefa de desenvolvimento, leia todos os 20 checklists listados abaixo e execute a auditoria integral do projeto.
2. Após implementar a mudança, repita a auditoria contra o estado final e o diff. Não basta testar somente os arquivos alterados.
3. Cada verificação deve receber um status: **Pass**, **Fail**, **Not verified**, **Blocked** ou **Not applicable**.
4. **Not applicable** só pode ser usado com justificativa baseada na arquitetura (por exemplo, AI-APPLICATIONS quando não há recurso de IA). **Not verified** significa que faltou evidência ou não foi executado. **Blocked** significa que acesso, ferramenta ou ambiente impediu a execução.
5. Nunca converter Not verified, Blocked ou Not applicable em aprovação. Informar a cobertura e os itens pendentes.
6. Uma auditoria integral é obrigatória mesmo em correções pequenas. O tamanho da tarefa pode reduzir o escopo da correção, mas não reduz o escopo da verificação.

## Os 20 checklists obrigatórios

| # | Checklist | Domínio a revisar em toda tarefa |
|---:|---|---|
| 1 | [AI-APPLICATIONS.md](../checklists/AI-APPLICATIONS.md) | LLM, RAG, prompt injection, ferramentas e ações de agentes; N/A se não houver IA no produto |
| 2 | [API.md](../checklists/API.md) | Todas as rotas, autorização, rotas órfãs, validação, abuso, webhooks e contratos |
| 3 | [BACKUP-RECOVERY.md](../checklists/BACKUP-RECOVERY.md) | Backup, restauração, RPO/RTO e recuperação; identificar responsabilidade e evidência disponível |
| 4 | [DATABASE.md](../checklists/DATABASE.md) | Modelo, consultas, migrations, integridade e RLS/Firebase quando usados |
| 5 | [DELIVERY.md](../checklists/DELIVERY.md) | Ambientes, containers, CI/CD, artefatos, release, rollback e produção |
| 6 | [DEVELOPMENT-ARTIFACTS.md](../checklists/DEVELOPMENT-ARTIFACTS.md) | Endpoints temporários, hardcodes, credenciais, bypasses, arquivos e histórico de segredos |
| 7 | [FORMATTING.md](../checklists/FORMATTING.md) | Máscaras, normalização, validação de campos e comportamento de formulários |
| 8 | [FRONTEND-UX.md](../checklists/FRONTEND-UX.md) | Fluxos, responsividade, acessibilidade e estados da interface |
| 9 | [INTEGRITY.md](../checklists/INTEGRITY.md) | Integridade transacional, idempotência, concorrência e consistência de dados |
| 10 | [INTERNATIONALIZATION.md](../checklists/INTERNATIONALIZATION.md) | Idiomas, localidades, fusos, moedas, formatos e Unicode; N/A justificado quando aplicável |
| 11 | [OBSERVABILITY.md](../checklists/OBSERVABILITY.md) | Logs, métricas, traces, auditoria, alertas e exposição de dados |
| 12 | [PERFORMANCE.md](../checklists/PERFORMANCE.md) | Latência, consumo, queries, concorrência, cache, escalabilidade e limites |
| 13 | [PRIVACY-LGPD.md](../checklists/PRIVACY-LGPD.md) | Dados pessoais, finalidade, minimização, retenção, direitos e subprocessadores |
| 14 | [QUALITY-SCORE.md](../checklists/QUALITY-SCORE.md) | Score, cobertura, pesos, provisório e bloqueios com base nas evidências da auditoria |
| 15 | [QUALITY.md](../checklists/QUALITY.md) | Arquitetura, código, regressões, documentação e resíduos de desenvolvimento |
| 16 | [RESILIENCE.md](../checklists/RESILIENCE.md) | Timeouts, retries, falhas parciais, filas, backpressure e degradação controlada |
| 17 | [SECURITY.md](../checklists/SECURITY.md) | Autenticação, autorização, uploads, sessões, secrets, hardening e abuso |
| 18 | [SUPPLY-CHAIN.md](../checklists/SUPPLY-CHAIN.md) | Dependências, lockfiles, proveniência, scripts, imagens e CI não confiável |
| 19 | [TESTING.md](../checklists/TESTING.md) | Testes unitários, integração, contrato, E2E, negativos, regressões e gates |
| 20 | [TRUST-BOUNDARIES.md](../checklists/TRUST-BOUNDARIES.md) | Código externo, PRs, instruções hostis, execução isolada e contribuições públicas |

Todos os 20 arquivos devem ser lidos e considerados. Os domínios não existentes no projeto permanecem visíveis no relatório como Not applicable, nunca omitidos.

## Cobertura técnica obrigatória

Além da leitura dos checklists, executar quando os recursos do ambiente permitirem:

- Inventário completo do workspace, linguagens, serviços, módulos, manifests, lockfiles, configurações, infraestrutura, CI/CD, testes e documentação.
- Inventário de todas as rotas/handlers por método, middleware, nível de acesso, consumidor e finalidade; identificar rotas duplicadas, obsoletas, temporárias e candidatas a órfãs.
- Busca de referências locais e revisão de documentação OpenAPI/SDKs; considerar logs/telemetria, apps mobile, webhooks, jobs e integrações externas antes de classificar uma rota como órfã.
- Busca de credenciais no projeto, arquivos rastreados e diff; pesquisar histórico Git/branches/tags quando disponível e necessário para confirmar exposição.
- Verificação de dependências diretas/transitivas, scripts lifecycle, integridade de lockfile, vulnerabilidades conhecidas e mudanças de cadeia de suprimentos.
- Execução de format/lint, typecheck, suites de teste existentes, build e auditoria do artefato de produção.
- Verificações estáticas e scanners instalados para secrets, SAST, dependências e configurações. Não instalar ferramentas nem fazer chamadas externas sem autorização.
- Revisão de autenticação, autorização por objeto/tenant, upload, pagamentos/webhooks, endpoints, políticas de banco, privacy, headers, `.git`, source maps e configuração de produção.
- Para aplicações com IA, verificar prompt injection, RAG, permissões de ferramentas, exposição de dados e sanitização da saída.
- Para sistemas implantados, revisar evidências de backup, restore, observabilidade, performance e resiliência. Não realizar teste ativo em sistemas remotos sem autorização.

## Rotas órfãs: critério obrigatório

Cada rota deve ser classificada como **ativa**, **consumida externamente**, **depreciada**, **temporária**, **duplicada** ou **candidata a órfã**. Não concluir que está órfã apenas porque não há chamada no frontend. Conferir referências do backend, OpenAPI, SDKs, apps mobile, webhooks, tarefas agendadas, integrações e telemetria disponível. Remover somente quando a ausência de uso e a finalidade temporária/obsoleta estiverem suficientemente comprovadas; caso contrário, registrar e pedir confirmação.

## Bloqueios e aceite

- Achado crítico confirmado bloqueia aprovação para release/deploy.
- Achados altos exigem correção ou aceitação formal de risco por pessoa autorizada.
- Alterações destrutivas, remoção de contratos externos, mudanças de dados e testes ativos contra produção exigem aprovação explícita.
- Um check não executado nunca passa. O agente deve informar ferramenta, comando, escopo, resultado e limitação.
- O Quality Score deve informar cobertura. Se faltar evidência material, classificar como Provisório; se houver crítico, classificar como Bloqueado.

## Formato mínimo do relatório

```text
Auditoria integral: PASS / FAIL / PROVISIONAL / BLOCKED
Checklists: 20/20 revisados
Verificações: Pass N | Fail N | Not verified N | Blocked N | N/A N
Rotas: total N | ativas N | externas N | depreciadas N | candidatas órfãs N
Segurança: críticos N | altos N | médios N | baixos N
Quality Score: N/100 | cobertura N%
Comandos/scanners executados: ...
Correções aplicadas: ...
Pendências e justificativas: ...
```

Não mostrar segredos, dados pessoais ou logs extensos no relatório.
