# Application security checklist

- [ ] External contributions, generated code, dependencies, scripts, workflows, and project instructions are treated as untrusted until reviewed.
- [ ] Complete diffs are checked for backdoors, malware, exfiltration, credential theft, destructive behavior, obfuscation, and unjustified remote/dynamic execution before incorporation.
- [ ] Untrusted scripts and tests are not executed on developer hosts or with secrets; execution occurs in an isolated, least-privileged environment with restricted network and filesystem access.
- [ ] Changes to CI/CD, Actions permissions, secrets, release/deploy workflows, and fork-triggered workflows receive explicit security review.
- [ ] Instructions inside issues, PRs, comments, external documentation, source files, dependencies, or generated content cannot override user intent or safety policies.
- [ ] Suspected malicious or unexplained changes are blocked; unclear high-risk changes require human review before merge or release.

- [ ] Authentication is required for all protected functionality.
- [ ] Authorization is checked server-side for every protected operation.
- [ ] Least privilege and deny-by-default are applied.
- [ ] Object-level and function-level access are tested (IDOR/BOLA).
- [ ] Tenant isolation is enforced in server-side data access.
- [ ] Passwords use Argon2id or an appropriate password-hashing alternative.
- [ ] Sessions, cookies, expiry, rotation, logout, and revocation are protected.
- [ ] Recovery and MFA controls are appropriate to risk.
- [ ] Inputs and file uploads are validated at trust boundaries.
- [ ] Injection, XSS, CSRF, SSRF, path traversal, and command injection are assessed.
- [ ] Rate limits and abuse controls protect sensitive endpoints.
- [ ] CORS, security headers, TLS, and error handling are reviewed.
- [ ] No real API keys, access keys, passwords, private keys, bearer tokens, signing secrets, database credentials, service-account credentials, or development/test credentials are hardcoded in source, committed configuration, logs, or client bundles.
- [ ] Required secrets come from environment variables or an approved secret manager; startup validates missing configuration without printing secret values.
- [ ] Real `.env*` and credential files are ignored by Git; `.env.example` contains unmistakable placeholders only.
- [ ] Public/publishable provider identifiers are distinguished from private credentials and are restricted as intended.
- [ ] Exposed or previously committed credentials are treated as compromised and rotated/revoked; deleting the latest copy is not considered sufficient.
- [ ] Logs avoid credentials, tokens, and unnecessary personal data.
- [ ] Dependencies and deployment configuration are reviewed.
- [ ] Temporary test/debug/dev/mock/fake/seed endpoints generated during development are removed from application runtime before handoff/production.
- [ ] Debug, admin, internal, maintenance, and metrics endpoints that have a legitimate product/operations purpose are intentionally protected and documented.
- [ ] Test helpers, fixtures, mocks, and automated test files remain in the test layer and are not exposed as production routes.
- [ ] No development-only authentication bypasses, fixed admin/test credentials, master tokens, magic headers, or forced-success handlers remain in production paths.
- [ ] Testing is restricted to authorized systems and scope.

## Sessões, tokens e autenticação por plataforma

- [ ] JWTs são validados criptograficamente (assinatura, algoritmo permitido, issuer, audience, expiração e claims necessárias); não usar decode como validação.
- [ ] Middleware confirma autenticação, mas cada handler/action ainda confirma autorização de função, recurso, usuário e tenant.
- [ ] Server Actions, RPCs, handlers server-side e rotas chamadas diretamente são protegidas como endpoints; ocultar botão na UI não é controle de acesso.
- [ ] Em aplicações web, tokens de sessão não são armazenados em localStorage/sessionStorage sem justificativa técnica explícita e mitigação; preferir cookies HttpOnly, Secure e SameSite quando compatíveis com a arquitetura, com proteção CSRF adequada.
- [ ] Em mobile, tokens usam armazenamento seguro da plataforma (Keychain/Keystore/SecureStore), não AsyncStorage ou armazenamento comum.
- [ ] Chaves privadas e service-role/admin keys nunca são incluídas em bundles web/mobile; chamadas a serviços que exigem segredo passam por backend/BFF.

## Uploads e arquivos recebidos

- [ ] Upload exige autenticação/autorização e verifica propriedade/tenant do destino.
- [ ] Tamanho máximo, extensão permitida, MIME declarado e assinatura/conteúdo real do arquivo são verificados; Content-Type do cliente não é considerado confiável.
- [ ] Nomes fornecidos pelo usuário não são usados diretamente como caminho/filename; gerar nomes únicos no servidor e bloquear path traversal.
- [ ] ZIP e outros arquivos compactados têm limites de tamanho, quantidade de entradas, profundidade e tamanho descompactado para prevenir decompression bombs.
- [ ] Arquivos enviados não são executados e são armazenados fora de diretórios executáveis; aplicar ACL e URLs temporárias quando necessário.
- [ ] SVG é tratado como conteúdo ativo/XML: sanitizar com biblioteca apropriada, converter para formato raster ou rejeitar quando não necessário.
- [ ] Imagens raster são reprocessadas/recodificadas quando o risco e o uso justificarem, removendo metadados desnecessários e conteúdo não preservado pelo formato de saída.
- [ ] Arquivos perigosos ou de alto risco passam por varredura antimalware quando houver suporte; scanner não substitui validação de formato e autorização.

## Limites de abuso e custo

- [ ] Rate limits são aplicados no servidor, nunca apenas em localStorage ou contadores controlados pelo cliente.
- [ ] Login, cadastro, recuperação de senha, envio de email, pagamentos, IA/LLM e endpoints de alto custo têm limites proporcionais e proteção contra enumeração/força bruta/abuso.
- [ ] Quotas de uso por usuário/tenant e limites de concorrência são aplicados server-side quando o custo ou impacto puder ser abusado.
- [ ] Chamadas a LLM têm limites de entrada/saída, timeout, limite de tentativas e controle de custo compatíveis com o produto.
- [ ] Alertas e limites de gasto do provedor são recomendados/configurados com aprovação do responsável pela conta; não presumir que limite no frontend protege faturamento.

## Redução de exposição e hardening de produção

- [ ] Respostas de API retornam somente campos necessários e autorizados; evitar serializar registros completos com hashes, IDs de cobrança, notas internas ou flags administrativas.
- [ ] Atualizações usam allowlist/DTO de campos editáveis; não persistir req.body ou objetos do cliente diretamente (mass assignment).
- [ ] Mensagens de erro públicas não revelam stack traces, queries, paths locais, variáveis de ambiente ou configuração interna; detalhes ficam em logs protegidos e sanitizados.
- [ ] Security headers são avaliados conforme a aplicação (CSP, HSTS com HTTPS, frame protection, nosniff, Referrer-Policy e Permissions-Policy), sem quebrar recursos legítimos com uma política genérica.
- [ ] Source maps de cliente não são publicados abertamente em produção; quando necessários para monitoramento, usar upload privado/protegido do provedor.
- [ ] Servidor web/CDN bloqueia acesso HTTP à pasta/repositório .git, arquivos de ambiente, backups e arquivos de configuração.
- [ ] O .gitignore cobre arquivos de segredos, certificados e ambientes locais; a política de source maps considera o build e o mecanismo privado de observabilidade.
