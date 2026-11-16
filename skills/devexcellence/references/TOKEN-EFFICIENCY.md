# Eficiência de contexto sem reduzir a cobertura de verificação

## Princípio obrigatório

A DevExcellence executa a auditoria integral em toda tarefa de desenvolvimento. Economia de tokens não autoriza selecionar apenas alguns checklists, ignorar módulos considerados não relacionados, fazer apenas análise incremental do diff ou omitir verificações por a mudança ser pequena.

## Operação automática

1. Leia instruções do projeto e estado Git.
2. Leia todos os 20 checklists definidos em `checklists/FULL-AUDIT.md`.
3. Execute a auditoria integral do repositório antes de alterar arquivos.
4. Implemente a solicitação respeitando os achados e bloqueios.
5. Repita a auditoria integral, os scans e os gates de validação no estado final.
6. Registre estados, evidências, cobertura e limitações. Nunca declare aprovado o que não foi executado.

## Como economizar tokens sem pular verificações

- Use ferramentas locais determinísticas (`rg`, `git grep`, scanners, lint, typecheck, testes e build) para coletar evidências de forma reproduzível.
- Execute comandos em lote quando isso não afetar isolamento nem segurança; limite a saída a falhas, avisos e contextos relevantes.
- Leia os 20 checklists completos, mas não copie seu conteúdo inteiro na resposta; referencie o status e os achados.
- Não repita explicações ou logs; preserve evidências resumidas e caminhos/linhas dos achados.
- Reutilize apenas resultados auxiliares que comprovadamente ainda correspondem à mesma versão/configuração, sem omitir a reexecução dos gates exigidos pelo full audit.
- Não delegue para vários agentes por padrão. A auditoria deve ser completa, não necessariamente multiagente.
- Não instale scanners ou dependências só para obter resultado sem autorização; registre como Blocked ou Not verified quando necessário.

## Escopo de execução segura

- Inspecione scripts antes de instalar ou executar dependências.
- Não disponibilize secrets a código de contribuições não revisadas.
- Execute código externo apenas em ambiente isolado, sem credenciais e com acesso de rede restrito.
- Não realize DAST, fuzzing intrusivo, pentest, varredura de rede ou teste contra produção/terceiros sem autorização e escopo definidos.
- Não altere dados, infraestrutura, permissões ou produção para forçar uma verificação sem consentimento.

## Status e evidências

Use exatamente:

- **Pass:** a verificação foi executada e passou.
- **Fail:** falha foi confirmada.
- **Not verified:** não foi executada ou não há evidência suficiente.
- **Blocked:** ferramenta, permissão ou ambiente impediu a execução.
- **Not applicable:** a capacidade ou domínio não existe no projeto, com justificativa concreta.

Not verified, Blocked e Not applicable não são aprovação. O relatório informa contagem e cobertura.

## Quality Score

Calcule o Quality Score a partir das evidências disponíveis e informe cobertura. Se a cobertura for insuficiente, use Provisional. Achado crítico aberto resulta em Blocked independentemente da nota.

## Limites

A auditoria integral aumenta o tempo de execução e o consumo de contexto. Isso é intencional: a cobertura de qualidade e segurança foi priorizada. A skill deve ser honesta sobre limites de ferramentas e não pode prometer segurança absoluta.

