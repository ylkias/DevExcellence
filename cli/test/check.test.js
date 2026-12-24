import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { runProjectChecks, shouldFail } from "../src/check.js";
function checks(options = {}) { return runProjectChecks({ includeVulnerabilities: false, ...options }); }
function requireGit(root) {
  const init = spawnSync("git", ["init", "-q"], { cwd: root });
  const add = spawnSync("git", ["add", "-f", "services/api/.env.production"], { cwd: root });
  return !init.error && init.status === 0 && !add.error && add.status === 0;
}
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),"devexcellence-"));
  fs.writeFileSync(path.join(root,"package.json"),JSON.stringify({scripts:{test:"node --test"}}));
  fs.writeFileSync(path.join(root,"yarn.lock"),"");
  fs.writeFileSync(path.join(root,"README.md"),"# test");
  fs.writeFileSync(path.join(root,".gitignore"),".env\n.env.*\n");
  fs.mkdirSync(path.join(root,".github","workflows"),{recursive:true});
  return root;
}
test("identifica stack e controles de estrutura",() => {
  const root=fixture();
  try {
    const r=checks({root});
    assert.ok(r.stack.includes("Node.js/JavaScript/TypeScript"));
    assert.equal(r.results.find(x=>x.id==="PROJECT-006").status,"pass");
    assert.equal(r.results.find(x=>x.id==="PROJECT-007").status,"pass");
    assert.ok(r.summary.testAudit);
    assert.equal(r.scope.testFileAudit,true);
    assert.equal(shouldFail(r),false);
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});
test("aponta segredo provável sem expor valor",() => {
  const root=fixture();
  try {
    fs.writeFileSync(path.join(root,"config.js"),'const api_'+'key = "'+'AbCdEfGhIjKlMnOpQrStUvWxYz012345'+'";');
    const r=checks({root});
    const f=r.results.find(x=>x.id==="SEC-CLI-003");
    assert.ok(f);
    assert.equal(f.evidence.includes("AbCdEfGhIjKlMnOpQrStUvWxYz012345"),false);
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});
test("fail-on never não bloqueia por severidade",() => {
  const root=fixture();
  try {
    fs.writeFileSync(path.join(root,"secret.js"),'const key = "'+'AKIA'+'1234567890ABCDEF'+'";');
    assert.equal(shouldFail(checks({root,failOn:"never"})),false);
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});
test("comandos externos exigem execução explícita e usam argv",() => {
  const root=fixture(), marker=path.join(root,"ran.txt");
  try {
    fs.mkdirSync(path.join(root,".devexcellence"));
    fs.writeFileSync(path.join(root,".devexcellence","config.json"),JSON.stringify({commands:[{name:"test marker",argv:["node","-e","require('node:fs').writeFileSync("+JSON.stringify(marker)+",'yes')"],required:true}]}));
    checks({root});
    assert.equal(fs.existsSync(marker),false);
    const r=checks({root,runCommands:true});
    assert.equal(fs.readFileSync(marker,"utf8"),"yes");
    assert.ok(r.results.some(x=>x.id==="RUN-1"&&x.status==="pass"));
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});
test("alerta quando Dockerfile copia todo o contexto sem .dockerignore", () => {
  const root=fixture();
  try {
    fs.writeFileSync(path.join(root,"Dockerfile"), "FROM node:22\nWORKDIR /app\nCOPY . .\n");
    const r=checks({root,includeSecrets:false});
    assert.ok(r.results.some(x=>x.id==="PROD-DOCKER-001"&&x.status==="review"));
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});
test("reconhece exclusões de diretórios e arquivos de teste no .dockerignore", () => {
  const root=fixture();
  try {
    fs.writeFileSync(path.join(root,"Dockerfile"), "FROM node:22\nWORKDIR /app\nCOPY . .\n");
    fs.writeFileSync(path.join(root,".dockerignore"),"**/tests\n**/__tests__\n**/__mocks__\n**/*.test.*\n**/*.spec.*\n**/*_test.go\n**/coverage\n");
    const r=checks({root,includeSecrets:false});
    assert.ok(r.results.some(x=>x.id==="PROD-DOCKER-002"&&x.status==="pass"));
    assert.ok(!r.results.some(x=>x.id==="PROD-DOCKER-001"));
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test("limite de inventário não marca truncamento quando há exatamente o limite de arquivos", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devexcellence-limit-"));
  try {
    for (let i = 0; i < 5; i++) fs.writeFileSync(path.join(root, `file-${i}.js`), "export const value = 1;");
    const r = checks({ root, includeSecrets: false, maxFiles: 5 });
    assert.ok(!r.results.some(x => x.id === "SEC-CLI-007" && x.title === "Cobertura da varredura incompleta"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test("detecta Dockerfile aninhado e aplica dockerignore específico", () => {
  const root = fixture();
  try {
    fs.mkdirSync(path.join(root, "services", "api"), { recursive: true });
    fs.writeFileSync(path.join(root, "services", "api", "Dockerfile"), "FROM node:22\nCOPY . .\n");
    fs.writeFileSync(path.join(root, "services", "api", "Dockerfile.dockerignore"), "**/tests\n**/*.test.*\n**/*.spec.*\n");
    const r = checks({ root, includeSecrets: false });
    assert.ok(r.results.some(x => x.id === "PROD-DOCKER-002" && x.file === "services/api/Dockerfile"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test("marca inventário truncado quando há arquivo além do limite", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devexcellence-limit-"));
  try {
    for (let i = 0; i < 6; i++) fs.writeFileSync(path.join(root, `extra-${i}.js`), "export const value = 1;");
    const r = checks({ root, includeSecrets: false, maxFiles: 5 });
    assert.ok(r.results.some(x => x.id === "SEC-CLI-007" && x.title === "Cobertura da varredura incompleta"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test("detecta arquivo .env versionado em subdiretório", () => {
  const root = fixture();
  try {
    fs.mkdirSync(path.join(root, "services", "api"), { recursive: true });
    fs.writeFileSync(path.join(root, "services", "api", ".env.production"), "TOKEN=placeholder");
    const init = requireGit(root);
    assert.equal(init, true);
    const r = checks({ root, includeSecrets: false });
    assert.ok(r.results.some(x => x.id === "SEC-CLI-005" && x.file === "services/api/.env.production"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test("inclui arquivos PEM e KEY no inventário de possíveis segredos", () => {
  const root = fixture();
  try {
    fs.writeFileSync(path.join(root, "private.pem"), "-----BEGIN PRIVATE KEY-----\\nREDACTED\\n");
    const r = checks({ root });
    assert.ok(r.results.some(x => x.id === "SEC-CLI-002" && x.file === "private.pem"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

function fakeTrivy(root, report, exitCode = 0) {
  const script = path.join(root, "fake-trivy.cjs");
  const payload = report === "INVALID" ? 'process.stdout.write("not-json")' : "process.stdout.write(" + JSON.stringify(JSON.stringify(report)) + ")";
  fs.writeFileSync(script, 'const args = process.argv.slice(2);\nif (args.includes("--version")) process.stdout.write("Version: 0.99.0\\n");\nelse { ' + payload + '; process.exitCode = ' + exitCode + '; }\n');
  return { trivyPath: process.execPath, trivyArgs: [script] };
}
test("scanner CVEs identifica CVE, pacote, versões, severidade e advisory HTTPS", () => {
  const root = fixture();
  try {
    const options = fakeTrivy(root, { Results: [{ Target: "package-lock.json", Vulnerabilities: [{
      VulnerabilityID: "GHSA-abcd-1234-efgh", VendorIDs: ["CVE-2026-12345"],
      PkgName: "example", InstalledVersion: "1.0.0", FixedVersion: "1.0.2",
      Severity: "LOW", CVSS: { nvd: { V3Score: 8.1 }, redhat: { V3Score: 3.7 } },
      PrimaryURL: "https://nvd.nist.gov/vuln/detail/CVE-2026-12345", Title: "Example vulnerability",
      DataSource: { Name: "Red Hat Product Security", URL: "https://access.redhat.com/security/" }, SeveritySource: "redhat", References: ["https://nvd.nist.gov/vuln/detail/CVE-2026-12345", "http://invalid.example/advisory"]
    }] }] });
    const report = runProjectChecks({ root, includeSecrets: false, ...options });
    const finding = report.results.find((item) => item.id === "VULN-CVE");
    assert.ok(finding);
    assert.deepEqual(finding.cveIds, ["CVE-2026-12345"]);
    assert.equal(finding.package, "example");
    assert.equal(finding.installedVersion, "1.0.0");
    assert.equal(finding.fixedVersion, "1.0.2");
    assert.equal(finding.severity, "low");
    assert.equal(finding.cvss, 3.7);
    assert.equal(finding.advisoryUrl, "https://nvd.nist.gov/vuln/detail/CVE-2026-12345");
    assert.equal(finding.dataSourceUrl, "https://access.redhat.com/security/");
    assert.equal(finding.severitySource, "redhat");
    assert.deepEqual(finding.references, ["https://nvd.nist.gov/vuln/detail/CVE-2026-12345"]);
    assert.equal(report.scope.vulnerabilityScan.status, "completed");
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("scanner ausente não declara CVEs limpas", () => {
  const root = fixture();
  try {
    const report = runProjectChecks({ root, includeSecrets: false, trivyPath: path.join(root, "missing-trivy") });
    assert.equal(report.scope.vulnerabilityScan.status, "not_verified");
    assert.ok(report.results.some((item) => item.id === "VULN-001" && item.status === "review"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("scanner sem vulnerabilidades registra resultado limitado ao inventário identificado", () => {
  const root = fixture();
  try {
    const report = runProjectChecks({ root, includeSecrets: false, ...fakeTrivy(root, { Results: [{ Target: "package-lock.json" }] }) });
    assert.equal(report.scope.vulnerabilityScan.status, "completed");
    assert.ok(report.results.some((item) => item.id === "VULN-000" && item.status === "pass"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("scanner sem targets reconhecidos marca cobertura como não verificada", () => {
  const root = fixture();
  try {
    const report = runProjectChecks({ root, includeSecrets: false, ...fakeTrivy(root, { Results: [] }) });
    assert.equal(report.scope.vulnerabilityScan.status, "not_verified");
    assert.ok(report.results.some((item) => item.id === "VULN-004" && item.status === "review"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("scanner com JSON inválido não declara análise concluída", () => {
  const root = fixture();
  try {
    const report = runProjectChecks({ root, includeSecrets: false, ...fakeTrivy(root, "INVALID") });
    assert.equal(report.scope.vulnerabilityScan.status, "error");
    assert.ok(report.results.some((item) => item.id === "VULN-003" && item.status === "review"));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("scanner com erro de execução não expõe saída bruta", () => {
  const root = fixture();
  try {
    const report = runProjectChecks({ root, includeSecrets: false, ...fakeTrivy(root, { Results: [] }, 2) });
    assert.equal(report.scope.vulnerabilityScan.status, "error");
    assert.ok(report.results.some((item) => item.id === "VULN-002" && !item.evidence.includes("fake-trivy")));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
