# Stack-aware security audit and PDF report

Use this procedure when the user explicitly requests a focused security audit using the five categories below, a file-by-file evidence report, or a generated security-audit PDF. It complements, and does not replace, the mandatory full-project audit in FULL-AUDIT.md.

The audit is read-only against application code. Do not fix findings, change policies, rotate credentials, or deploy remediations unless the user separately asks. Create only audit artifacts under docs/security-audit/.

## 1. Detect the actual stack first

Inspect manifests, imports, lockfiles, source layout, framework configuration, infrastructure, and runtime entry points. Record evidence for:
- Language(s) and versions.
- Backend framework, entry points, routers/controllers/handlers, RPC and server actions.
- Frontend framework, build tool, bundle/output directory, and client/server boundaries.
- ORM/query builder, database drivers, and actual data stores.
- Authentication mechanism: sessions/cookies, JWT, OAuth/OIDC, API keys, custom middleware/guards, managed auth, or another mechanism.
- Data-isolation mechanism: PostgreSQL/Supabase RLS, Firebase rules, tenant middleware/context, ORM scopes, explicit user_id/organization_id/workspace_id filters, or a combination.
- Deployment/runtime configuration: Dockerfiles/Compose, Kubernetes/Helm, Terraform, cloud manifests, CI workflows, scripts, email/template systems, and startup validation.

Do not assume Supabase, PostgreSQL, Prisma, Next.js, or any other technology. If a surface is absent, mark it Not applicable and explain why.

## 2. Five mandatory categories

### A. Data isolation: tenant/owner boundary (BANCO SEM TRANCA)

Identify the actual isolation mechanism first. Then inspect all relevant data-access paths:
- Supabase/PostgreSQL: exposed tables, RLS enablement, SELECT/INSERT/UPDATE/DELETE policies, predicates, USING and WITH CHECK, views, functions, RPCs, privileged/service-role clients, and bypass roles.
- Firebase/Firestore: rules, default-deny behavior, collection/document ownership, Admin SDK usage, and server-side authorization.
- Custom APIs: every list, detail, search, filter, aggregate, report, export, bulk, download, GraphQL resolver, RPC, and background-job query. Follow joins, subqueries, and secondary lookups.
- Middleware/ORM scopes: prove context comes from the authenticated principal, cannot be overridden by client input, applies to each query path, and is not bypassed by raw SQL or alternate clients.

Report only when inspected code/policies prove a caller can cross an owner or tenant boundary. Name the actual isolation mechanism and the exact missing or bypassed control. Inspect read and write paths, including attempts to change ownership fields.

### B. Browser-only permission gates

Enumerate frontend gates such as isAdmin, canEdit, role, permissions, conditional admin menus, disabled buttons, hidden actions, and route guards. Trace each sensitive action to its server endpoint, controller, server action, RPC, resolver, or mutation.

For every privileged operation (administration, settings, user management, role changes, destructive writes, exports), verify equivalent server-side authorization on every reachable entry point. A hidden button or client route guard is not authorization. Report only a confirmed mismatch where the backend accepts a request without the required privilege check. Include feature flags and deployment conditions. If there is no frontend, mark this category Not applicable.

### C. IDOR/BOLA: complete object-handler coverage

Build a complete inventory of backend route handlers, server actions, RPC procedures, resolvers, and externally callable equivalents. Enumerate by framework conventions and route registration, then reconcile with tests, API specs, and runtime registration where available.

Inspect every handler receiving object IDs through path, query, body, nested payload, batch IDs, or indirect references. Verify the server loads the object and checks owner/tenant/role authorization before reading, changing, exporting, or deleting it. Follow secondary lookups and child-object IDs; a parent check does not automatically authorize every related object.

Report inventory totals and coverage (for example, 42 handlers enumerated / 42 reviewed). If exhaustive enumeration or review is impossible, state the exact gap and do not claim complete coverage. An ID parameter alone is not an IDOR; demonstrate the missing ownership check.

### D. Embedded and exposed secrets

Inspect source, tracked/untracked configuration, frontend code and build output, environment templates, Docker/Compose, Kubernetes/Helm, Terraform, CI/CD, scripts, deployment manifests, docs, examples, and test utilities.

Look for private API keys, tokens, passwords, database credentials, JWT/webhook/session signing secrets, private keys/certificates, service-account credentials, default admin/test credentials, and valid-looking development secrets. Inspect interpolated defaults such as `${VAR:-valor-default}`, Compose defaults, chart values, Terraform locals/variables, and startup behavior. Determine whether a default is a real credential or becomes one when an environment variable is absent, and whether startup validation rejects placeholders/defaults.

When Git is available, inspect tracked secret files and relevant history across branches/tags using git log, git log -S, or an installed secret scanner. Do not print values. Inspect frontend build artifacts for server-only secrets and public source-map exposure. Distinguish public/publishable identifiers from private credentials; do not report public keys as secrets without evidence of misuse or missing restrictions.

Unconfirmed patterns remain Not verified, not findings. Record if history or bundle inspection cannot be performed.

### E. Untrusted input and XSS

Frontend sinks to inspect include innerHTML, outerHTML, insertAdjacentHTML, document.write, dangerouslySetInnerHTML, Vue v-html, Angular innerHTML bindings, Svelte raw HTML, framework equivalents, Markdown/HTML rendering, rich-text editors, user-controlled href/src/URLs, javascript: and data: schemes, SVG, eval, new Function, dynamic script construction, and unsafe template compilation.

Backend inspection must cover user-controlled values entering HTML emails, notification templates, server-rendered pages, PDFs rendered from HTML, and other HTML responses. Verify that a suitable sanitizer/encoder exists and is used at each actual sink with context-appropriate handling. Having a sanitizer dependency is not proof of protection; review configuration, allowed tags/attributes/protocols, and bypasses.

Report only sinks where attacker-controlled content reaches an executable/rendered context without adequate sanitization/encoding. If no frontend or HTML output exists, mark that scope Not applicable.

## 3. Evidence and finding rules

- Report only findings confirmed in source/configuration actually inspected; no hypothetical or scanner-only vulnerability claims.
- Recalculate exact line numbers from the current tree immediately before handoff (for example, nl -ba path/to/file). Do not reuse old line numbers or memory.
- Each finding includes category, severity (crítica, alta, média, baixa, informativa), exact path:line/range, short code excerpt, exploitability, impact, prerequisites/feature flags/configuration, and correction recommendation.
- Mask all credentials and personal data in excerpts. Never place live secret values in chat, JSON, issue text, logs, or PDF.
- Explain a concrete exploit path and required conditions. Distinguish reachable production paths from test-only code, disabled routes, inaccessible surfaces, and feature-flagged features.
- Do not report a missing control based only on a failed text search. Follow call graphs, inherited guards, ORM hooks, policy inheritance, and shared authorization helpers.
- Record verified protections as Pontos fortes, with file/line evidence (for example, every handler in a router calls the shared workspace-authorization helper before data access). Do not inflate coverage beyond what was reviewed.
- Put unresolved areas in a separate coverage/limitations section as Not verified or Blocked; never turn uncertainty into a finding or pass.
- Group trivial related findings when one root-cause fix addresses them. Do not create issues for informational observations without action.

Use conservative severity: Critical for direct privileged compromise, broad cross-tenant exposure, or exposed private signing/master credentials with demonstrated impact; High for practical unauthorized access or sensitive-data disclosure with realistic prerequisites; Medium for meaningful exploitation requiring additional conditions or limited scope; Low for constrained impact or defense-in-depth weakness; Informative for verified positive/observational details without an actionable vulnerability. State assumptions where severity depends on configuration.

## 4. Report data and GitHub issues

Create docs/security-audit/audit-data.json from the inspected evidence. Include project_name, audit_date, scope, scope_details, stack, methodology, coverage, strengths, weaknesses, findings, recommendations, and issues.

Each finding must include id, category, severity, title, file, exact line/range, description, code, exploitability, and optional conditions. Each strength should include title, location, and evidence. Recommendations need priority (P1, P2, P3...), title, and description.

Each actionable issue must use title format [Segurança] descrição curta da falha. Suggested labels: security plus severity (critical/high/medium/low). The issue body itself must include its title and labels and contain: problem/exploitability, evidence with file:line and a redacted code excerpt, impact, proposed fix, and verifiable acceptance checklist. Group related trivial findings only when a single fix addresses them.

## 5. Generate the PDF in the audited project

Create:
- docs/security-audit/relatorio-auditoria-seguranca.pdf
- docs/security-audit/generate_report.py (copy the Skill template)
- docs/security-audit/audit-data.json (evidence-backed source data)
- docs/security-audit/README.md with exact regeneration commands.

Use an isolated Python virtual environment. Never install ReportLab or Matplotlib globally or into the project's runtime dependencies. Prefer a temporary venv outside the committed artifacts; otherwise create a local .venv and exclude it from Git. Install only reportlab and matplotlib in that isolated environment when missing.

The PDF must contain:
1. Cover: “Relatório de Auditoria de Segurança — <nome do projeto>”, date, scope, detected stack, and methodology explaining how the five categories map to the stack.
2. Executive summary: severity counts, donut chart by severity, and stacked bar chart by category/severity. Palette: crítica #B91C1C, alta #EA580C, média #D97706, baixa #2563EB, ponto forte #059669. When there are no findings, show zero; never fabricate chart data.
3. Evidence-backed strengths and central weaknesses.
4. Findings table: severity chip, arquivo:linha, description/evidence.
5. Prioritized recommendations P1, P2, P3, etc.
6. Final section “ISSUES PARA O GITHUB” with each complete issue between “--- ISSUE n ---” and “--- FIM ISSUE n ---”. This must be the last report section.

Use A4, about 2 cm margins, header/footer with report name and page number. Do not clip code, tables, chart labels, issue bodies, or Portuguese accents.

## 6. Verify the PDF before handoff

- Confirm the output exists and is a valid PDF; record page count using pdfinfo, pypdf, or equivalent.
- Render every page to images with pdftoppm, PyMuPDF, or another available renderer and inspect every page, including charts, long tables, and issue pages.
- Check chart rendering/colors, page breaks, repeated table headers, wrapping, legibility, and confirm ISSUES PARA O GITHUB is actually the last section.
- Fix and regenerate visual defects. Remove temporary rendered images and temporary environments after verification unless requested.
- If generation or rendering is unavailable, mark Blocked/Not verified and explain why. Never claim PDF verification merely because a file was written.

## 7. Final response

List verified findings in chat file by file and line by line, including severity, exploitability, conditions, evidence snippet, and recommendation. Then summarize strengths, handler coverage, non-applicable categories, limitations, and exact paths to the PDF, generator, and evidence JSON. Never claim “all clear” unless the entire declared scope was actually reviewed.
