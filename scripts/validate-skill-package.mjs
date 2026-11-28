import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const pkg=path.join(root,"skills","devexcellence");
const errors=[];
const requireFile=(p)=>{if(!fs.existsSync(path.join(pkg,p)))errors.push("Ausente: skills/devexcellence/"+p);};
requireFile("SKILL.md"); requireFile("references/MODULE-SELECTION.md"); requireFile("references/AUTO-ACTIVATION.md"); requireFile("references/SECURITY-AUDIT-PDF.md"); requireFile("agents/openai.yaml");
requireFile("templates/security-audit/generate_report.py"); requireFile("templates/security-audit/audit-data.example.json");
for(const p of ["checklists","references","templates"]) if(!fs.statSync(path.join(pkg,p),{throwIfNoEntry:false})?.isDirectory()) errors.push("Diretório ausente: "+p);
if(fs.existsSync(path.join(root,"SKILL.md"))) errors.push("Remova SKILL.md da raiz; o pacote canônico fica em skills/devexcellence.");
const skill=fs.existsSync(path.join(pkg,"SKILL.md"))?fs.readFileSync(path.join(pkg,"SKILL.md"),"utf8"):"";
const fm=skill.match(/^---\s*\n([\s\S]*?)\n---/);
if(!fm||!/^name:\s*devexcellence\s*$/m.test(fm[1])||!/^description:\s*\S/m.test(fm[1]))errors.push("Frontmatter Agent Skills inválido.");
if(fm){
  const description=fm[1].match(/^description:\s*(.+)$/m)?.[1]??"";
  if(description.length>1024)errors.push("A description excede 1024 caracteres.");
  if(!/automatically activate/i.test(description)||!/first conversation/i.test(description))errors.push("A description precisa declarar ativação automática na primeira conversa.");
}
const openaiPath=path.join(pkg,"agents","openai.yaml");
if(fs.existsSync(openaiPath)){
  const openai=fs.readFileSync(openaiPath,"utf8");
  if(!/^policy:\s*\n\s+allow_implicit_invocation:\s*true\s*$/m.test(openai))errors.push("agents/openai.yaml precisa manter allow_implicit_invocation: true.");
}
for(const [,link] of skill.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){
  if(/^(https?:|mailto:|#)/i.test(link))continue;
  const target=path.resolve(pkg,decodeURIComponent(link.split("#")[0]));
  if(!target.startsWith(pkg+path.sep)||!fs.existsSync(target))errors.push("Link local inválido: "+link);
}
const pkgChecks=path.join(pkg,"checklists");
// The installable package is canonical. Root-level checklist copies are legacy snapshots.
const rootTpl=path.join(root,"templates"),pkgTpl=path.join(pkg,"templates");
for(const f of fs.readdirSync(rootTpl).filter(x=>x.endsWith(".md"))){
  if(!fs.existsSync(path.join(pkgTpl,f))||!fs.readFileSync(path.join(rootTpl,f)).equals(fs.readFileSync(path.join(pkgTpl,f))))errors.push("Template ausente/divergente no pacote: "+f);
}
const checklistFiles=fs.existsSync(pkgChecks)?fs.readdirSync(pkgChecks).filter(x=>x.endsWith(".md")):[];
const count=checklistFiles.filter(x=>x!=="FULL-AUDIT.md").length;
if(!checklistFiles.includes("FULL-AUDIT.md"))errors.push("Protocolo FULL-AUDIT.md ausente.");
if(count!==20)errors.push("Esperados 20 checklists de domínio; encontrados: "+count);
const result={ok:errors.length===0,package:"skills/devexcellence",checklistCount:count,fullAuditProtocol:checklistFiles.includes("FULL-AUDIT.md"),errors};
console.log(JSON.stringify(result,null,2));
if(errors.length)process.exitCode=1;