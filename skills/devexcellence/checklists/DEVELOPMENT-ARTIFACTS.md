# Vibe-coding development artifact and hardcoded-secret cleanup

This checklist is mandatory for every software-development task, not only tasks explicitly described as security work.

## When to check

- [ ] At the beginning of each development task, perform the complete project-wide baseline inspection required by [FULL-AUDIT.md](FULL-AUDIT.md), including route registrations, source/configuration, tracked and untracked files, and relevant Git history when exposure is suspected.
- [ ] Before handing off the task, repeat the complete audit against the final project state and diff; a targeted review of changed files is supplemental and never replaces the full-project verification.
- [ ] Search tracked and untracked project source/configuration. Exclude dependency folders, generated output, build artifacts, minified bundles, and vendored code from source analysis to reduce noise; inspect final build artifacts separately where the delivery checklist requires it. Never print discovered secret values in logs or the response.

## Temporary test and debug endpoints

Inspect route declarations, controllers, router registrations, middleware, and handler implementations across the project's actual framework. Look for development leftovers such as routes or handlers named or behaving like `/test`, `/testing`, `/debug`, `/dev`, `/mock`, `/fake`, `/seed`, `/temporary`, or endpoints that expose environment/configuration, dump data, return forced success, reset databases, create test users, or bypass authentication.

- [ ] Determine the purpose and exposure of each suspicious route by reading its handler, registration, callers, documentation, and environment conditions. A name match alone is not proof that a route is disposable.
- [ ] Remove confirmed temporary, unused, or Vibe Coding-generated test/debug endpoints from the application runtime. Remove their route registration and stale production references as well.
- [ ] Do not leave a test-only route available in a production build. If a test harness is genuinely required, keep it in the automated test/tooling layer and ensure it cannot be deployed as an application endpoint.
- [ ] Preserve legitimate product endpoints even when their names contain words such as "test" or "debug"; do not delete a route that has a documented business purpose merely because of its name.
- [ ] Preserve unit, integration, contract, and end-to-end test files, fixtures, mocks, and test utilities that belong to the test suite. The rule is to remove temporary runtime endpoints, not automated tests.
- [ ] Add or update automated tests when removing or changing a route so that the intended route inventory and access controls remain verified.

## Hardcoded keys, secrets, and development credentials

Search source code, frontend bundles, configuration, scripts, committed environment files, examples, CI files, and the final diff for literal credentials and suspicious assignments such as API keys, access keys, client secrets, private keys, passwords, bearer tokens, signing secrets, database credentials, and service-account credentials.

- [ ] Never add or retain a real API key, token, password, private key, connection credential, or signing secret in source code, client-side code, committed configuration, logs, screenshots, test output, or documentation.
- [ ] Do not hardcode development/test credentials, shared admin passwords, master tokens, bypass codes, or valid-looking fake keys in application code. A credential created only to make a Vibe Coding demo work is not an acceptable implementation.
- [ ] Read required secrets from environment variables or an approved secret manager. Keep secret access server-side; never expose private values through public frontend variables or API responses.
- [ ] Validate required configuration at startup and fail safely with a message naming the missing variable, never its value.
- [ ] Keep an `.env.example` with variable names and unmistakable placeholders only (for example `CHANGE_ME`); never copy real values into it. Ensure real `.env*` files and credential files are ignored by Git, except explicitly approved templates such as `.env.example`.
- [ ] Distinguish genuine secrets from public identifiers/configuration (for example provider publishable keys). Verify intended exposure, provider restrictions, and environment before classifying; do not remove public configuration blindly.
- [ ] Remove confirmed hardcoded secrets from the working tree and replace required configuration with environment/secret-manager references. Mask values in all reports.
- [ ] If a secret was committed or otherwise exposed, treat it as compromised: recommend immediate revocation/rotation. Removing it from the latest file does not make the old credential safe. Do not rewrite Git history without explicit approval.

## Development-only bypasses and unsafe shortcuts

- [ ] Remove fake authentication, fixed test/admin accounts, magic headers, master passwords, hardcoded OTPs, disabled authorization, permissive CORS added for convenience, debug switches enabled by default, and mock responses wired into production paths.
- [ ] Keep mocks and fixtures inside the test boundary; ensure production code uses the real authenticated and authorized flow.
- [ ] Move environment-specific service URLs and endpoints into environment-aware configuration when they differ between local, test, staging, and production. Do not break legitimate local test configuration.

## Cleanup and evidence

- [ ] Automatically clean up a finding when it is clearly a temporary development artifact and its removal does not alter a legitimate product workflow.
- [ ] If a suspicious endpoint or configuration may have a real business purpose, inspect its usage and ask before deleting it; do not guess.
- [ ] Run the narrowest relevant tests, route checks, lint/type checks, or build after cleanup in addition to the complete verification matrix.
- [ ] In the handoff, state whether the checks ran, what temporary artifacts were removed, and what remains unresolved. Never claim a clean scan if search/tool access was unavailable or the scan was not performed.

## Git hygiene e segredos no histórico

- [ ] Verificar se .gitignore exclui ambientes reais (.env, .env.local e variantes), chaves privadas/certificados e arquivos de configuração com credenciais; manter somente templates com placeholders.
- [ ] Verificar artefatos de build e source maps para garantir que arquivos internos/sensíveis não sejam commitados ou publicados abertamente.
- [ ] Quando houver suspeita de vazamento, pesquisar o histórico completo e todas as branches/tags com ferramentas disponíveis (por exemplo, Gitleaks ou TruffleHog); não limitar a busca ao HEAD.
- [ ] Se um segredo aparecer no histórico, considerar comprometido e orientar revogação/rotação imediata. Apagar o arquivo ou fazer novo commit não neutraliza a credencial exposta.
- [ ] Nunca apresentar o valor encontrado em terminal, comentário, issue, relatório ou resposta; mascarar a evidência.
