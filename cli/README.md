# DevExcellence CLI 0.5.0

CLI opcional para mantenedores e CI/CD. Não é necessário para instalar ou usar a skill. Requer Node.js 20+ e não possui dependências de runtime.

## Executar a partir do repositório

```bash
node cli/bin/devexcellence.js help
node cli/bin/devexcellence.js check
node cli/bin/devexcellence.js init
node cli/bin/devexcellence.js score
```

Esses comandos só são necessários para quem mantém ou integra o próprio CLI. Usuários finais instalam apenas a skill com o comando único documentado em [docs/INSTALLATION.md](../docs/INSTALLATION.md); não precisam clonar este repositório.

## Comandos

### context-plan

Prioriza checklists relacionados aos arquivos alterados (staged, unstaged e novos no Git) para organizar o contexto. Essa seleção é somente uma heurística de priorização: não reduz a auditoria integral obrigatória dos 20 domínios definida em `skills/devexcellence/checklists/FULL-AUDIT.md`. Use múltiplos `--file caminho` para informar escopo manual ou `--all` para listar todos os módulos. A estimativa de tokens é heurística (bytes/4), não representa a contagem real do provedor.

```bash
node cli/bin/devexcellence.js context-plan
node cli/bin/devexcellence.js context-plan --file src/api/orders.ts --file src/services/orders.ts --json
node cli/bin/devexcellence.js context-plan --all
```

### check

Faz verificações locais e heurísticas: detecção de stack, lockfile, README, licença, estrutura de testes, auditoria estática dos arquivos de teste, CI, proteção de arquivos `.env`, arquivos de ambiente rastreados pelo Git e padrões comuns de possíveis segredos.

Opções: `--json`, `--output arquivo`, `--fail-on critical|high|medium|low|never`, `--run`, `--no-secrets`, `--no-test-audit`, `--no-vulnerabilities`.

A auditoria de testes procura casos sem assertions, assertions fracas/tautológicas, testes ignorados, mocks excessivos e ausência de cenários negativos/limites reconhecíveis. Ela não consegue comprovar a autoria por IA nem a efetividade real dos testes. A varredura de segredos não é SAST/DAST, pentest ou auditoria completa de dependências. Valores que pareçam segredos não são incluídos no resultado. A varredura é heurística e limitada a arquivos de texto com tamanho controlado.

A auditoria estática dos arquivos de teste é executada por padrão; use `--fail-on high` para bloquear a partir da severidade alta ou `--no-test-audit` para desativá-la. Consulte [Auditoria de testes](../docs/TEST-AUDIT.md).

#### Inteligência de vulnerabilidades e CVEs

Por padrão, `check` tenta executar o [Trivy](https://trivy.dev/latest/getting-started/installation/) para analisar o filesystem local com o scanner de vulnerabilidades (`trivy fs --scanners vuln`). O Trivy reconhece pacotes de sistemas operacionais, dependências específicas de linguagens e alguns softwares não empacotados; a cobertura depende dos arquivos, formatos e versões que ele consegue identificar. Não existe garantia de detecção para toda linguagem, binário ou componente.

Instale o Trivy seguindo a documentação oficial antes de executar a análise. O scanner mantém uma base de vulnerabilidades que pode ser baixada/atualizada pela rede; portanto, o comando pode exigir conectividade e acesso aos registries configurados. O código do projeto é analisado localmente pelo Trivy. A versão do scanner e o status da análise são registrados no relatório. O Trivy gerencia automaticamente suas bases, mas a saída integrada não informa a data de atualização da base; esse campo fica explicitamente como `not_reported_by_scanner_output`, não como atualidade confirmada. Se o Trivy estiver ausente, falhar, retornar JSON inválido, não reconhecer nenhum target ou não concluir, o relatório marcará a cobertura como `not_verified` ou `error` — nunca como análise limpa.

Cada achado inclui, quando fornecidos pelo scanner: identificador do advisory, CVE(s) relacionados, pacote, versão instalada, versão corrigida, severidade, origem da severidade, status do advisory, CVSS, alvo, fonte de dados, URL HTTPS da fonte e referências HTTPS disponíveis. Identificadores GHSA ou de outros catálogos também podem aparecer sem um CVE associado. Severidade e versão corrigida podem variar conforme o advisory do ecossistema/fabricante; confirme a aplicabilidade nas fontes oficiais antes de priorizar. Uma execução sem achados significa apenas que nenhuma vulnerabilidade conhecida foi retornada para os componentes identificados pela base utilizada, não que o projeto esteja livre de vulnerabilidades.

Use `--no-vulnerabilities` somente quando quiser desativar explicitamente essa etapa. A ausência do Trivy gera um item de revisão; para fazer a política de CI bloquear também por cobertura incompleta, use `--fail-on medium`. Consulte as [referências oficiais do Trivy sobre vulnerabilidades](https://trivy.dev/docs/latest/scanner/vulnerability/) e [filesystem](https://trivy.dev/docs/latest/references/configuration/cli/trivy_filesystem/).

Comandos externos só podem ser executados com `--run` e configuração explícita em `.devexcellence/config.json`, usando arrays `argv`; shell não é utilizado. Exemplo: [devexcellence.config.json](../examples/devexcellence.config.json). Revise comandos e permissões antes de habilitá-los.

### init e score

`init` cria `.devexcellence/assessment.json` com os pesos padrão e controles em estado `not_assessed`. Preencha as evidências e status antes de executar `score`.

Estados: `pass` (100%), `partial` (50%), `fail` (0%), `not_applicable` (excluído com justificativa) e `not_assessed` (reduz a cobertura). Achado crítico aberto bloqueia o gate; achado alto aberto exige revisão; cobertura abaixo do limite mantém o resultado provisório.


### production-audit / release-audit

Inspeciona o diretório real que será publicado. O comando é obrigatório depois do build e antes de publicar/deployar:

```bash
node cli/bin/devexcellence.js production-audit --path ./dist
```

Copie examples/.dockerignore.production para o nome de ignore reconhecido pelo Docker (.dockerignore ou arquivo específico do Dockerfile) e ajuste os padrões ao seu projeto. Use o caminho do artefato efetivamente implantado (por exemplo, dist, build, .next/standalone ou diretório de pacote extraído). Qualquer arquivo/diretório de teste reconhecido ou varredura incompleta bloqueia o release (exit code 1). Caminho ausente/inválido retorna 2. O relatório deve ser salvo fora do diretório auditado.

A auditoria detecta diretórios de teste, arquivos .test.* /.spec.*, padrões comuns de Python/Go/JVM/.NET/Ruby, configurações de frameworks, mocks, fixtures de teste, snapshots e relatórios de cobertura. Ela não inspeciona diretamente imagens Docker ou arquivos bundle para descobrir código de teste embutido; extraia o filesystem da imagem/pacote para um diretório isolado e audite-o.

## Códigos de saída

- `0`: sem bloqueio pelo limiar configurado; não significa certificação.
- `1`: gate bloqueado/falha conforme limiar.
- `2`: uso, entrada ou configuração inválida.

## Privacidade e operação

O CLI não envia o código do projeto por uma integração própria. A etapa opcional de vulnerabilidades executa o Trivy localmente e pode acessar a rede para obter/atualizar sua base de vulnerabilidades, conforme a configuração do scanner. O arquivo `.devexcellence/assessment.json` e relatórios/cache locais devem permanecer fora do versionamento conforme `.gitignore`.

## Testes e limites

Execute `cd cli && npm test`. O CI cobre Node.js 20 e 22. O CLI não substitui a análise contextual da skill nem scanners especializados; a evidência, o escopo e as limitações devem permanecer explícitos.
