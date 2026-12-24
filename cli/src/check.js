import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { auditTestFiles } from "./test-audit.js";

const SKIP = new Set([".git", "node_modules", ".next", ".nuxt", "dist", "build", "coverage", ".turbo", ".venv", "vendor", "__pycache__"]);
const TEXT_EXT = new Set([".js",".jsx",".mjs",".cjs",".ts",".tsx",".json",".yml",".yaml",".toml",".ini",".env",".py",".go",".rs",".java",".kt",".php",".rb",".cs",".sh",".ps1",".sql",".html",".css",".scss",".vue",".svelte",".md",".txt",".xml",".properties",".pem",".key",".crt",".cer"]);
const RANK = { info: 0, low: 1, medium: 2, high: 3, critical: 4 };

function add(results, id, title, severity, status, evidence, extra = {}) {
  results.push({ id, title, severity, status, evidence, ...extra });
}
function walk(root, limit = 3000) {
  const files = [];
  const unreadableDirectories = [];
  function visit(dir, rel = "") {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); }
    catch { unreadableDirectories.push(rel || "."); return; }
    for (const entry of entries) {
      if (files.length > limit) return;
      if (entry.isSymbolicLink()) continue;
      const full = path.join(dir, entry.name), relative = path.posix.join(rel, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP.has(entry.name)) visit(full, relative);
      } else if (entry.isFile() && (TEXT_EXT.has(path.extname(entry.name).toLowerCase()) || /^\\.env(?:\\.|$)/.test(entry.name))) {
        files.push({ full, relative });
      }
    }
  }
  visit(root);
  const truncated = files.length > limit;
  return { files: truncated ? files.slice(0, limit) : files, truncated, unreadableDirectories };
}
export function detectStack(root) {
  const has = (...names) => names.some((n) => fs.existsSync(path.join(root, n)));
  const stack = [];
  if (has("package.json")) stack.push("Node.js/JavaScript/TypeScript");
  if (has("pyproject.toml","requirements.txt","Pipfile")) stack.push("Python");
  if (has("go.mod")) stack.push("Go");
  if (has("Cargo.toml")) stack.push("Rust");
  if (has("pom.xml","build.gradle","build.gradle.kts")) stack.push("Java/Kotlin");
  if (has("composer.json")) stack.push("PHP");
  if (has("Gemfile")) stack.push("Ruby");
  try { if (fs.readdirSync(root).some((n) => /\.csproj$|\.sln$/i.test(n))) stack.push(".NET"); } catch { /* inventory reports inaccessible root */ }
  if (has("Dockerfile","compose.yaml","docker-compose.yml")) stack.push("Docker");
  if (has("next.config.js","next.config.mjs","next.config.ts")) stack.push("Next.js");
  return [...new Set(stack)];
}
function checkIgnore(root) {
  const file = path.join(root, ".gitignore");
  if (!fs.existsSync(file)) return false;
  return fs.readFileSync(file, "utf8").split(/\r?\n/).map((x) => x.trim()).some((x) => [".env", ".env.*", "**/.env", "**/.env.*"].includes(x));
}
function secretScan(files, results) {
  const patterns = [
    { id: "SEC-CLI-001", title: "Possível chave AWS", severity: "critical", regex: /\bAKIA[0-9A-Z]{16}\b/g },
    { id: "SEC-CLI-002", title: "Possível chave privada", severity: "critical", regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g },
    { id: "SEC-CLI-003", title: "Possível segredo hardcoded", severity: "high", regex: /(?:api[_-]?key|client[_-]?secret|access[_-]?token|password|passwd)\s*[:=]\s*["']?([A-Za-z0-9+/_.=-]{24,})/gi }
  ];
  let count = 0;
  for (const file of files) {
    if (count >= 100) break;
    if (/^\.env(?:\.|$)/.test(path.posix.basename(file.relative))) {
      add(results, "SEC-CLI-004", "Arquivo de ambiente encontrado", "medium", "review", "Verifique se contém configuração sensível e está fora do versionamento.", { file: file.relative });
    }
    let stat, text;
    try { stat = fs.statSync(file.full); if (stat.size > 1024 * 1024) continue; text = fs.readFileSync(file.full, "utf8"); } catch { continue; }
    if (text.includes("\u0000")) continue;
    for (const p of patterns) {
      p.regex.lastIndex = 0;
      let match;
      while ((match = p.regex.exec(text)) !== null && count < 100) {
        const line = text.slice(0, match.index).split("\n").length;
        add(results, p.id, p.title, p.severity, "review", "Possível segredo; valor omitido. Confirme e rotacione se for real.", { file: file.relative, line });
        count++;
        if (!match[0].length) p.regex.lastIndex++;
      }
    }
  }
  return { count, capped: count >= 100 };
}
function runConfigured(root, results) {
  const configPath = path.join(root, ".devexcellence", "config.json");
  if (!fs.existsSync(configPath)) return;
  let config;
  try { config = JSON.parse(fs.readFileSync(configPath, "utf8")); }
  catch { add(results, "CFG-001", "Configuração inválida", "medium", "fail", "config.json não contém JSON válido."); return; }
  if (!Array.isArray(config.commands)) { add(results, "CFG-002", "Comandos inválidos", "medium", "fail", "commands deve ser uma lista de objetos com argv."); return; }
  config.commands.forEach((item, i) => {
    if (!item || !Array.isArray(item.argv) || !item.argv.length || item.argv.some((x) => typeof x !== "string")) {
      add(results, "RUN-" + (i + 1), "Comando inválido", "medium", "fail", "Use argv como lista de strings; shell não é utilizado."); return;
    }
    const timeout = Number.isInteger(item.timeoutMs) ? Math.min(600000, Math.max(1000, item.timeoutMs)) : 120000;
    const r = spawnSync(item.argv[0], item.argv.slice(1), { cwd: root, encoding: "utf8", timeout, shell: false, stdio: "ignore" });
    const ok = !r.error && r.status === 0;
    add(results, "RUN-" + (i + 1), item.name || item.argv[0], item.required ? "high" : "medium", ok ? "pass" : "fail",
      r.error ? "Não executado: " + r.error.message : "Código de saída: " + r.status, { command: item.argv });
  });
}


function safeField(value, fallback = "", limit = 256) {
  if (typeof value !== "string") return fallback;
  const normalized = value.replace(/[\u0000-\u001f\u007f|]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit);
  return normalized || fallback;
}
function safeAdvisoryUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.toString() : null;
  } catch { return null; }
}
function vulnerabilityScan(root, results, options = {}) {
  const binary = options.trivyPath || "trivy";
  const prefix = Array.isArray(options.trivyArgs) ? options.trivyArgs : [];
  const spawn = (args) => spawnSync(binary, [...prefix, ...args], {
    cwd: root, encoding: "utf8", timeout: 600000, maxBuffer: 30 * 1024 * 1024, shell: false
  });
  const versionRun = spawn(["--version"]);
  if (versionRun.error || versionRun.status !== 0) {
    add(results, "VULN-001", "Scanner de vulnerabilidades indisponível", "medium", "review",
      "CVEs não foram verificadas. Instale o Trivy e execute novamente; ausência do scanner não significa ausência de vulnerabilidades.");
    return { status: "not_verified", scanner: "Trivy", available: false, scanned: false, vulnerabilities: 0 };
  }
  const version = (versionRun.stdout || "").trim().split(/\r?\n/)[0].slice(0, 120);
  const run = spawn(["fs", "--scanners", "vuln", "--format", "json", "--quiet", root]);
  if (run.error || run.status !== 0) {
    const reason = run.error?.code === "ETIMEDOUT" ? "tempo limite excedido" : "execução retornou erro";
    add(results, "VULN-002", "Análise de vulnerabilidades não concluída", "high", "review",
      "Trivy " + reason + ". Verifique conectividade, cache/base de vulnerabilidades, permissões e logs locais; saída bruta foi omitida.");
    return { status: "error", scanner: "Trivy", available: true, scanned: false, vulnerabilities: 0, version };
  }
  let report;
  try { report = JSON.parse(run.stdout || ""); }
  catch {
    add(results, "VULN-003", "Relatório de vulnerabilidades inválido", "high", "review",
      "Trivy não retornou JSON válido. Nenhuma conclusão sobre CVEs pode ser feita.");
    return { status: "error", scanner: "Trivy", available: true, scanned: false, vulnerabilities: 0, version };
  }
  if (!report || !Array.isArray(report.Results)) {
    add(results, "VULN-003", "Relatório de vulnerabilidades incompleto", "high", "review",
      "O JSON do Trivy não contém a estrutura Results esperada. Nenhuma conclusão sobre CVEs pode ser feita.");
    return { status: "error", scanner: "Trivy", available: true, scanned: false, vulnerabilities: 0, version };
  }
  if (report.Results.length === 0) {
    add(results, "VULN-004", "Nenhum componente reconhecido para análise", "medium", "review",
      "O Trivy não identificou targets compatíveis no projeto. A cobertura de CVEs não foi confirmada; verifique manifests, lockfiles, formatos e artefatos suportados.");
    return { status: "not_verified", scanner: "Trivy", available: true, scanned: true, vulnerabilities: 0, version, database: { updateMode: "Trivy default", freshness: "not_reported_by_scanner_output" } };
  }
  const findings = [];
  for (const target of report.Results) {
    for (const item of (Array.isArray(target?.Vulnerabilities) ? target.Vulnerabilities : [])) {
      const vulnerabilityId = safeField(item?.VulnerabilityID, "UNKNOWN", 128);
      const vendorIds = Array.isArray(item?.VendorIDs) ? item.VendorIDs : item?.VendorIDs && typeof item.VendorIDs === "object" ? Object.values(item.VendorIDs).flat() : [];
      const cveIds = [...new Set([vulnerabilityId, ...vendorIds].filter((id) => typeof id === "string" && /^CVE-\d{4}-\d{4,}$/i.test(id)))];
      const severityValue = String(item?.Severity || "UNKNOWN").toLowerCase();
      const severity = ["critical", "high", "medium", "low"].includes(severityValue) ? severityValue : "unknown";
      const cvssBySource = item?.CVSS && typeof item.CVSS === "object" ? item.CVSS : {};
      const cvssObjects = [cvssBySource[item?.SeveritySource], ...Object.values(cvssBySource).filter((entry) => entry !== cvssBySource[item?.SeveritySource])].filter(Boolean);
      const cvss = cvssObjects.map((entry) => Number(entry?.V3Score ?? entry?.V2Score ?? entry?.V4Score)).find((n) => Number.isFinite(n) && n >= 0 && n <= 10);
      const record = {
        vulnerabilityId,
        cveIds,
        package: safeField(item?.PkgName, "unknown", 256),
        installedVersion: safeField(item?.InstalledVersion, "unknown", 128),
        fixedVersion: safeField(item?.FixedVersion, "", 256) || null,
        severity,
        vulnerabilityStatus: safeField(item?.Status, "unknown", 64),
        cvss: cvss ?? null,
        target: safeField(target?.Target, "", 512),
        vulnerabilityTitle: safeField(item?.Title || item?.Description || vulnerabilityId, vulnerabilityId, 500),
        advisoryUrl: safeAdvisoryUrl(item?.PrimaryURL),
        references: (Array.isArray(item?.References) ? item.References : []).map(safeAdvisoryUrl).filter(Boolean).slice(0, 20),
        dataSource: safeField(item?.DataSource?.Name, "", 200) || null,
        dataSourceUrl: safeAdvisoryUrl(item?.DataSource?.URL),
        severitySource: safeField(item?.SeveritySource, "", 100) || null
      };
      findings.push(record);
      const findingId = cveIds.length ? "VULN-CVE" : "VULN-ADVISORY";
      const displayId = cveIds.length ? cveIds.join(", ") : vulnerabilityId;
      add(results, findingId, displayId + " (" + vulnerabilityId + ") — " + record.package, severity, "review",
        "Versão instalada: " + record.installedVersion + "; versão corrigida: " + (record.fixedVersion || "não informada") +
        "; CVSS: " + (record.cvss ?? "não informado") + "; fonte: " + (record.dataSource || "não informada") +
        "; origem da severidade: " + (record.severitySource || "não informada") +
        "; status do advisory: " + record.vulnerabilityStatus + "; advisory: " + (record.advisoryUrl || "não informado") +
        "; referências HTTPS: " + (record.references.slice(0, 3).join(", ") || "não informadas") + ". Confirme a aplicabilidade antes de priorizar a correção.",
        record);
    }
  }
  if (!findings.length) {
    add(results, "VULN-000", "Nenhuma vulnerabilidade conhecida identificada", "info", "pass",
      "Trivy concluiu a análise sem retornar vulnerabilidades conhecidas nos componentes que conseguiu identificar. Isso não comprova ausência de falhas.");
  }
  return { status: "completed", scanner: "Trivy", available: true, scanned: true, vulnerabilities: findings.length, version, database: { updateMode: "Trivy default", freshness: "not_reported_by_scanner_output" } };
}

function auditDockerBuildContext(root, results) {
  const dockerfiles = [];
  function visit(dir, relative = "") {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const rel = path.posix.join(relative, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP.has(entry.name)) visit(path.join(dir, entry.name), rel);
      } else if (entry.isFile() && (entry.name.toLowerCase() === "dockerfile" || entry.name.toLowerCase().startsWith("dockerfile."))) {
        dockerfiles.push(rel);
      }
    }
  }
  visit(root);
  for (const dockerfile of dockerfiles) {
    const full = path.join(root, ...dockerfile.split("/"));
    let content;
    try { content = fs.readFileSync(full, "utf8"); } catch { continue; }
    const copiesWholeContext = new RegExp("^\\s*(?:COPY|ADD)\\s+(?:--[^\\s]+\\s+)*\\.\\/?\\s+", "im").test(content);
    if (!copiesWholeContext) continue;
    const specificIgnore = full + ".dockerignore";
    const ignorePath = fs.existsSync(specificIgnore) ? specificIgnore : path.join(root, ".dockerignore");
    let lines = [];
    if (fs.existsSync(ignorePath)) {
      try { lines = fs.readFileSync(ignorePath, "utf8").split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#")); } catch {}
    }
    const excludesTestDirs = lines.some((line) => {
      const value = line.toLowerCase();
      return ["test", "tests", "__tests__", "__mocks__", "__fixtures__", "__snapshots__", "coverage"].some((name) => value === name || value.endsWith("/" + name) || value.endsWith("/" + name + "/**") || value.endsWith("/" + name + "/"));
    });
    const excludesTestFiles = lines.some((line) => {
      const value = line.toLowerCase();
      return value.includes("*.test.*") || value.includes("*.spec.*") || value.includes("*_test.go") || value.includes("*_test.py") || value.includes("test_*.py");
    });
    if (!excludesTestDirs || !excludesTestFiles) {
      add(results, "PROD-DOCKER-001", "Contexto Docker pode incluir arquivos de teste", "high", "review",
        !fs.existsSync(ignorePath)
          ? "Dockerfile copia todo o contexto e não possui .dockerignore específico; arquivos de teste podem entrar na imagem. Crie exclusões e valide a imagem/artefato final."
          : "As regras do .dockerignore não demonstram exclusão de diretórios e arquivos de teste. Revise os padrões e valide o artefato final.",
        { file: dockerfile, ignoreFile: fs.existsSync(ignorePath) ? path.relative(root, ignorePath) : null });
    } else {
      add(results, "PROD-DOCKER-002", "Exclusões de testes no contexto Docker", "info", "pass",
        "Foram encontradas regras para diretórios e arquivos de teste em " + path.relative(root, ignorePath) + ". A imagem final ainda precisa passar por production-audit.",
        { file: dockerfile, ignoreFile: path.relative(root, ignorePath) });
    }
  }
}
export function runProjectChecks(options = {}) {
  const root = path.resolve(options.root || process.cwd());
  const results = [], stack = detectStack(root);
  add(results, "PROJECT-001", "Detecção de stack", "info", "pass", stack.join(", ") || "Stack não identificada.");
  const lockfiles = ["package-lock.json","npm-shrinkwrap.json","yarn.lock","pnpm-lock.yaml","bun.lockb","bun.lock","poetry.lock","Pipfile.lock","Cargo.lock","go.sum","composer.lock","Gemfile.lock"];
  const lock = lockfiles.find((x) => fs.existsSync(path.join(root, x)));
  add(results, "PROJECT-002", "Lockfile de dependências", lock ? "info" : "medium", lock ? "pass" : "review", lock ? "Localizado: " + lock : "Nenhum lockfile conhecido localizado.");
  const readme = ["README.md","README","readme.md"].some((x) => fs.existsSync(path.join(root, x)));
  add(results, "PROJECT-003", "Documentação inicial", readme ? "info" : "low", readme ? "pass" : "review", readme ? "README localizado." : "README não localizado.");
  const license = ["LICENSE","LICENSE.md","LICENCE"].some((x) => fs.existsSync(path.join(root, x)));
  add(results, "PROJECT-004", "Declaração de licença", license ? "info" : "low", license ? "pass" : "review", license ? "Arquivo localizado; titularidade e termos não foram avaliados." : "Nenhum arquivo de licença localizado.");
  const ignored = checkIgnore(root);
  add(results, "PROJECT-005", "Proteção de arquivos .env", ignored ? "info" : "medium", ignored ? "pass" : "review", ignored ? ".gitignore contém regra para .env." : "Confirme .gitignore e exclusão dos arquivos de ambiente.");
  const packageJson = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")); } catch { return {}; } })();
  const hasTests = Boolean(packageJson.scripts?.test) || ["test","tests","__tests__","spec"].some((x) => fs.existsSync(path.join(root, x)));
  add(results, "PROJECT-006", "Estrutura de testes", hasTests ? "info" : "medium", hasTests ? "pass" : "review", hasTests ? "Script/diretório de testes localizado; não executado." : "Nenhuma estrutura de testes reconhecida.");
  const ci = fs.existsSync(path.join(root, ".github", "workflows")) || [".gitlab-ci.yml","Jenkinsfile","azure-pipelines.yml"].some((x) => fs.existsSync(path.join(root, x)));
  add(results, "PROJECT-007", "Pipeline CI/CD", ci ? "info" : "medium", ci ? "pass" : "review", ci ? "Configuração localizada; não executada." : "Pipeline não localizada.");
  auditDockerBuildContext(root, results);
  const inventoryLimit = Number.isInteger(options.maxFiles) ? Math.min(200000, Math.max(1, options.maxFiles)) : 3000;
  const inventory = walk(root, inventoryLimit);
  const testAudit = options.testAudit === false
    ? { summary: { files: 0, testCases: 0, assertions: 0, filesWithoutAssertions: 0, weakAssertionFiles: 0, skippedTests: 0, filesWithoutNegativeCases: 0 }, results: [] }
    : auditTestFiles(inventory.files);
  results.push(...testAudit.results);
  const trackedEnv = (() => {
    const r = spawnSync("git", ["ls-files", "--cached"], { cwd: root, encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
    if (r.error || r.status !== 0) return [];
    return r.stdout.split(/\r?\n/).filter((file) => /^\.env(?:\.|$)/i.test(path.posix.basename(file)));
  })();
  if (trackedEnv.length) for (const file of trackedEnv) add(results, "SEC-CLI-005", "Arquivo .env versionado", "critical", "fail", "Arquivo de ambiente parece estar no Git; remova-o do histórico conforme política e rotacione segredos.", { file });
  else if (!ignored) add(results, "SEC-CLI-006", "Regras de exclusão .env", "medium", "review", "Não foi encontrada regra explícita de exclusão .env.");
  if (inventory.truncated || inventory.unreadableDirectories.length) {
    add(results, "SEC-CLI-007", "Cobertura da varredura incompleta", "high", "review",
      "A varredura pode estar incompleta. Arquivos acima do limite: " + (inventory.truncated ? "sim" : "não") +
      "; diretórios não lidos: " + inventory.unreadableDirectories.length + ".");
  }
  if (options.includeSecrets !== false) {
    const scan = secretScan(inventory.files, results);
    if (scan.capped) add(results, "SEC-CLI-007", "Limite da varredura de segredos", "medium", "review", "A análise de padrões de segredo atingiu o limite de 100 ocorrências.");
  }
  const vulnerability = options.includeVulnerabilities === false
    ? { status: "skipped", scanner: "Trivy", available: false, scanned: false, vulnerabilities: 0 }
    : vulnerabilityScan(root, results, options);
  if (options.runCommands) runConfigured(root, results);
  const threshold = options.failOn === "never" ? Infinity : RANK[options.failOn] ?? RANK.critical;
  const blocking = results.some((x) => ["fail","review"].includes(x.status) && RANK[x.severity] >= threshold);
  return {
    tool: "DevExcellence CLI", version: "0.5.0", projectRoot: root, generatedAt: new Date().toISOString(), stack,
    scope: { networkAccess: vulnerability.available, networkReason: "Trivy may download or update its vulnerability database", externalScannerExecuted: vulnerability.available, vulnerabilityScan: vulnerability, secretPatternScan: options.includeSecrets !== false, testFileAudit: options.testAudit !== false, configuredCommandsExecuted: Boolean(options.runCommands) },
    summary: { checks: results.length, findings: results.filter((x) => ["fail","review"].includes(x.status)).length, gate: blocking ? "FAIL" : "PASS", failOn: options.failOn || "critical", testAudit: testAudit.summary, vulnerabilityScan: vulnerability },
    results,
    limitations: ["Varredura de segredos é heurística e pode gerar falsos positivos/negativos.", "Auditoria de testes é estática/heurística; não identifica com confiabilidade autoria IA/humana e não prova efetividade.", "A análise de vulnerabilidades depende do Trivy e de sua base local/remota; componentes e formatos não reconhecidos não são cobertos. Trivy pode atualizar bases de dados pela rede.",
      "A análise de vulnerabilidades não substitui SAST/DAST, pentest, revisão de advisories dos fabricantes ou validação de explorabilidade.", "Comandos externos só executam com opção explícita --run e configuração argv.", "Resultado não é certificação de segurança, qualidade ou conformidade."]
  };
}
export function shouldFail(report) { return report.summary.gate === "FAIL"; }
export function renderCheckText(report) {
  return ["DevExcellence CLI " + report.version, "Projeto: " + report.projectRoot, "Stack: " + (report.stack.join(", ") || "não identificada"),
    "Gate: " + report.summary.gate + " | Verificações: " + report.summary.checks + " | Itens para revisão: " + report.summary.findings,
    "Análise CVE: " + report.summary.vulnerabilityScan.status + " | Vulnerabilidades: " + report.summary.vulnerabilityScan.vulnerabilities,
    "Auditoria de testes: " + report.summary.testAudit.files + " arquivo(s), " + report.summary.testAudit.testCases + " caso(s), " + report.summary.testAudit.assertions + " assertion(s), " + report.summary.testAudit.filesWithoutAssertions + " arquivo(s) sem assertions, " + report.summary.testAudit.skippedTests + " teste(s) ignorado(s).", "",
    ...report.results.map((x) => "[" + x.status.toUpperCase() + "] " + x.id + " — " + x.title + " (" + x.severity + ")\n  " + x.evidence),
    "", "Limitações:", ...report.limitations.map((x) => "- " + x)].join("\n");
}
export function renderCheckMarkdown(report) {
  return ["# Relatório DevExcellence", "", "- Projeto: " + report.projectRoot, "- Gerado em: " + report.generatedAt,
    "- Stack: " + (report.stack.join(", ") || "não identificada"), "- Gate: " + report.summary.gate,
    "- Análise CVE: " + report.summary.vulnerabilityScan.status + " (" + report.summary.vulnerabilityScan.vulnerabilities + " vulnerabilidade(s)); scanner: " + (report.summary.vulnerabilityScan.version || "indisponível"),
    "- Auditoria de testes: " + report.summary.testAudit.files + " arquivo(s), " + report.summary.testAudit.testCases + " caso(s), " + report.summary.testAudit.assertions + " assertion(s), " + report.summary.testAudit.filesWithoutAssertions + " arquivo(s) sem assertions, " + report.summary.testAudit.skippedTests + " teste(s) ignorado(s).", "",
    "| ID | Verificação | Severidade | Status | Evidência |", "|---|---|---|---|",
    ...report.results.map((x) => "| " + x.id + " | " + x.title.replaceAll("|", "\\|") + " | " + x.severity + " | " + x.status + " | " + x.evidence.replaceAll("|", "\\|").replaceAll("\n", " ") + " |"),
    "", "## Limitações", ...report.limitations.map((x) => "- " + x), ""].join("\n");
}
