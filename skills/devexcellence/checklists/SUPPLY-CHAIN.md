# Dependências e cadeia de suprimentos de software

- [ ] Dependências diretas e transitivas são inventariadas.
- [ ] Lockfile é versionado e consistente com o gerenciador de pacotes.
- [ ] Dependências sem uso, duplicadas, abandonadas ou excessivamente permissivas são avaliadas.
- [ ] Vulnerabilidades conhecidas são verificadas com scanner atualizado e cobertura documentada (por exemplo, Trivy/OSV-Scanner), abrangendo dependências diretas, transitivas e pacotes de sistema quando suportados.
- [ ] Para cada achado, registrar identificador (CVE/GHSA/outro), pacote/ecossistema, versão afetada, versão corrigida, severidade, CVSS quando disponível, fonte de dados e advisory oficial.
- [ ] Confirmar os achados nas bases oficiais do ecossistema, NVD/CVE Program, OSV, GitHub Security Advisories ou avisos do fabricante; considerar backports e divergências de severidade dos fornecedores.
- [ ] Scanner ausente, base desatualizada, erro, inventário incompleto ou formato não suportado é registrado como cobertura não verificada — nunca como ausência de vulnerabilidades.
- [ ] A análise documenta a versão do scanner, a data/versão da base quando disponível e os limites de detecção; quando a data da base não for exposta, registra-se como não verificada. Resultado sem achados não é tratado como prova de segurança.
- [ ] Atualizações consideram impacto, compatibilidade, manutenção e risco de breaking changes.
- [ ] Origem e integridade de pacotes, imagens de containers e artefatos são verificadas.
- [ ] Segredos e tokens não são inseridos em manifests, scripts, imagens ou pipelines.
- [ ] Licenças são identificadas e avaliadas conforme a política da organização.
- [ ] SBOM em formato reconhecido (por exemplo, CycloneDX ou SPDX) é considerada para releases relevantes.
- [ ] Artefatos críticos possuem proveniência, assinatura ou mecanismo de verificação quando exigido.
- [ ] Imagens de container usam versões controladas e são analisadas.
- [ ] Pipelines não executam scripts não confiáveis com permissões elevadas.
- [ ] Dependabot, Renovate ou mecanismo equivalente possui revisão e política de atualização.
- [ ] Resultados de scanners são triados; presença de alerta não é automaticamente vulnerabilidade explorável.

## Critério de aceite

A origem, versão, integridade e risco das dependências relevantes são rastreáveis. Exceções possuem justificativa e responsável.

## Revisão de contribuições e código externo (obrigatória antes de incorporar)

- [ ] Toda contribuição, fork, patch, snippet, template, binário e conteúdo externo é tratado como não confiável, independentemente da reputação do autor.
- [ ] Diff integral e arquivos adicionados/modificados/removidos são revisados antes de incorporar.
- [ ] Scripts de instalação e lifecycle, hooks, plugins, actions e comandos de build/test são inspecionados antes de execução.
- [ ] Dependências novas são justificadas, verificadas por origem, versão, integridade, mantenedor, scripts de instalação e dependências transitivas.
- [ ] Código ofuscado, comportamento remoto/dinâmico, telemetria não declarada, exfiltração, backdoor, shell reverso ou comportamento destrutivo bloqueia a contribuição até esclarecimento.
- [ ] Workflows de PR/fork não recebem secrets nem permissões excessivas; revisar em especial pull_request_target, checkout de forks, publicação e deploy.
- [ ] Execução de código não confiável ocorre somente em ambiente descartável, sem segredos, com menor privilégio, filesystem e rede restritos.
- [ ] Scanners e CI complementam, mas não substituem, revisão do diff e aprovação humana para mudanças de alto risco.
- [ ] Contribuições que não podem ser compreendidas e validadas não são incorporadas.
