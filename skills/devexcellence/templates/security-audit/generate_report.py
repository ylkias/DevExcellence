#!/usr/bin/env python3
"""Generate an evidence-backed DevExcellence security-audit PDF."""
from __future__ import annotations
import argparse, json, sys, tempfile
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path
from xml.sax.saxutils import escape
import matplotlib
matplotlib.use("Agg")
from matplotlib import pyplot as plt
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Image, LongTable, PageBreak, Paragraph, Preformatted, SimpleDocTemplate, Spacer, Table, TableStyle

SEV = ["crítica", "alta", "média", "baixa", "informativa"]
ALIASES = {"critica":"crítica", "critico":"crítica", "critical":"crítica", "high":"alta", "medium":"média", "moderate":"média", "low":"baixa", "info":"informativa", "informational":"informativa"}
COLORS = {"crítica":"#B91C1C", "alta":"#EA580C", "média":"#D97706", "baixa":"#2563EB", "informativa":"#64748B", "strong":"#059669"}
INK = colors.HexColor("#172033"); PALE = colors.HexColor("#F3F6FA"); BORDER = colors.HexColor("#D8DEE9"); MUTED = colors.HexColor("#526079")

def severity(value):
    s = ALIASES.get(str(value or "informativa").lower().strip(), str(value or "informativa").lower().strip())
    if s not in SEV: raise ValueError(f"Severidade inválida: {value}")
    return s

def txt(value): return escape(str(value if value is not None else "")).replace("\n", "<br/>")
def p(value, style): return Paragraph(txt(value), style)

def validate(d):
    if not isinstance(d, dict): raise ValueError("JSON deve ser um objeto.")
    for k in ("project_name", "scope", "stack", "methodology"):
        if not d.get(k): raise ValueError(f"Campo obrigatório ausente: {k}")
    for k in ("strengths", "weaknesses", "findings", "recommendations", "issues"):
        if not isinstance(d.get(k, []), list): raise ValueError(f"{k} deve ser uma lista")
    d.setdefault("audit_date", date.today().isoformat())
    for i, f in enumerate(d.get("findings", []), 1):
        for k in ("category", "severity", "file", "line", "description", "code", "exploitability"):
            if f.get(k) in (None, ""): raise ValueError(f"Achado {i}: campo obrigatório {k}")
        f["severity"] = severity(f["severity"])
    for i, issue in enumerate(d.get("issues", []), 1):
        if not all(issue.get(k) for k in ("title", "labels", "body")): raise ValueError(f"Issue {i}: title, labels e body são obrigatórios")
        labels = issue["labels"] if isinstance(issue["labels"], list) else [str(issue["labels"])]
        if issue["title"] not in issue["body"] or any(str(label) not in issue["body"] for label in labels):
            raise ValueError(f"Issue {i}: body deve conter o título e todas as labels para permitir copiar/colar sem contexto externo")
    for k in ("scope_details", "strengths", "weaknesses", "findings", "recommendations", "issues", "coverage"):
        d.setdefault(k, [] if k != "coverage" else {})
    return d

def charts(d, folder):
    counts = Counter({s: 0 for s in SEV}); cats = defaultdict(Counter)
    for f in d["findings"]:
        s = severity(f["severity"]); counts[s] += 1; cats[str(f["category"])][s] += 1
    donut = folder / "severity.png"; fig, ax = plt.subplots(figsize=(5, 4), dpi=180); values = [(s, counts[s]) for s in SEV if counts[s]]
    if values:
        wedges, _ = ax.pie([v for _, v in values], colors=[COLORS[s] for s, _ in values], startangle=90, wedgeprops={"width": .38, "edgecolor": "white", "linewidth": 2})
        ax.text(0, 0, str(sum(v for _, v in values)), ha="center", va="center", fontsize=22, fontweight="bold", color="#172033")
        ax.legend(wedges, [f"{s.capitalize()}: {v}" for s, v in values], loc="lower center", bbox_to_anchor=(.5, -.14), ncol=2, frameon=False, fontsize=8)
    else:
        ax.pie([1], colors=["#E2E8F0"], startangle=90, wedgeprops={"width": .38, "edgecolor": "white"})
        ax.text(0, 0, "0", ha="center", va="center", fontsize=22, fontweight="bold"); ax.text(0, -1.2, "Nenhum achado confirmado", ha="center", fontsize=8, color="#526079")
    ax.set_title("Achados por severidade", fontsize=11, fontweight="bold"); fig.tight_layout(); fig.savefig(donut, bbox_inches="tight"); plt.close(fig)
    bars = folder / "categories.png"; fig, ax = plt.subplots(figsize=(8.5, 4.2), dpi=180); names = sorted(cats, key=lambda x: sum(cats[x].values()), reverse=True)
    if names:
        left = [0] * len(names); ys = list(range(len(names)))
        for s in SEV:
            vals = [cats[n][s] for n in names]; ax.barh(ys, vals, left=left, color=COLORS[s], label=s.capitalize(), height=.62); left = [left[i] + vals[i] for i in range(len(vals))]
        totals = [sum(cats[n].values()) for n in names]; ax.set_yticks(ys, labels=names, fontsize=8); ax.invert_yaxis(); ax.set_xlim(0, max(4, max(totals) * 1.35))
        for y, total in zip(ys, totals): ax.text(total + .06, y, str(total), va="center", fontsize=8, color="#172033")
        ax.set_xlabel("Quantidade de achados", fontsize=8); ax.legend(loc="lower right", frameon=False, fontsize=8, ncol=3); ax.grid(axis="x", alpha=.18); ax.set_axisbelow(True)
    else:
        ax.text(.5, .5, "Nenhum achado confirmado por categoria", ha="center", va="center", transform=ax.transAxes, color="#526079"); ax.set_xticks([]); ax.set_yticks([])
    ax.set_title("Achados por categoria e severidade", fontsize=11, fontweight="bold")
    for side in ("top", "right", "left"): ax.spines[side].set_visible(False)
    fig.tight_layout(); fig.savefig(bars, bbox_inches="tight"); plt.close(fig); return donut, bars

def footer(canvas, doc, title):
    w, h = A4; canvas.saveState(); canvas.setStrokeColor(BORDER); canvas.setLineWidth(.5)
    if doc.page > 1:
        canvas.line(2*cm, h-1.35*cm, w-2*cm, h-1.35*cm); canvas.setFont("Helvetica", 7.5); canvas.setFillColor(MUTED); canvas.drawString(2*cm, h-1.08*cm, title[:95])
    canvas.line(2*cm, 1.35*cm, w-2*cm, 1.35*cm); canvas.setFont("Helvetica", 7.5); canvas.setFillColor(MUTED)
    canvas.drawString(2*cm, .95*cm, "DevExcellence | Relatório de Auditoria de Segurança"); canvas.drawRightString(w-2*cm, .95*cm, f"Página {doc.page}"); canvas.restoreState()

def build(d, out):
    st = getSampleStyleSheet()
    st.add(ParagraphStyle(name="Cover", parent=st["Title"], fontName="Helvetica-Bold", fontSize=23, leading=29, textColor=INK, spaceAfter=14))
    st.add(ParagraphStyle(name="H1x", parent=st["Heading1"], fontSize=16, leading=21, textColor=INK, spaceBefore=8, spaceAfter=9, keepWithNext=True))
    st.add(ParagraphStyle(name="StrongH1", parent=st["Heading1"], fontSize=16, leading=21, textColor=colors.HexColor(COLORS["strong"]), spaceBefore=8, spaceAfter=9, keepWithNext=True))
    st.add(ParagraphStyle(name="H2x", parent=st["Heading2"], fontSize=11, leading=14, textColor=INK, spaceBefore=7, spaceAfter=5, keepWithNext=True))
    st.add(ParagraphStyle(name="Bodyx", parent=st["BodyText"], fontSize=8.5, leading=12, textColor=INK, spaceAfter=5, splitLongWords=1))
    st.add(ParagraphStyle(name="Smallx", parent=st["BodyText"], fontSize=7.2, leading=9.4, textColor=INK, splitLongWords=1))
    st.add(ParagraphStyle(name="CodeX", parent=st["Code"], fontName="Courier", fontSize=6.5, leading=8.2, textColor=INK, backColor=PALE, borderPadding=6, leftIndent=4, rightIndent=4, spaceBefore=4, spaceAfter=7))
    st.add(ParagraphStyle(name="IssueH", parent=st["Heading3"], fontSize=9.3, leading=12, textColor=INK, spaceBefore=8, spaceAfter=4, keepWithNext=True))
    title = f"Relatório de Auditoria de Segurança — {d['project_name']}"; out.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(str(out), pagesize=A4, rightMargin=2*cm, leftMargin=2*cm, topMargin=1.8*cm, bottomMargin=1.8*cm, title=title, author="DevExcellence")
    story = [Spacer(1, 2.2*cm), Paragraph("DEVEXCELLENCE", ParagraphStyle("Brand", parent=st["Normal"], fontName="Helvetica-Bold", fontSize=10, textColor=colors.HexColor(COLORS["strong"]), spaceAfter=22)), Paragraph("Relatório de Auditoria de Segurança — "+txt(d["project_name"]), st["Cover"]), Spacer(1, .5*cm)]
    cover = [[p("Data", st["Smallx"]), p(d["audit_date"], st["Bodyx"])], [p("Escopo", st["Smallx"]), p(d["scope"], st["Bodyx"])], [p("Stack detectada", st["Smallx"]), p(d["stack"], st["Bodyx"])]]
    t = Table(cover, colWidths=[3.2*cm, 13*cm]); t.setStyle(TableStyle([("BACKGROUND",(0,0),(0,-1),PALE),("VALIGN",(0,0),(-1,-1),"TOP"),("BOX",(0,0),(-1,-1),.6,BORDER),("INNERGRID",(0,0),(-1,-1),.35,BORDER),("LEFTPADDING",(0,0),(-1,-1),8),("RIGHTPADDING",(0,0),(-1,-1),8),("TOPPADDING",(0,0),(-1,-1),8),("BOTTOMPADDING",(0,0),(-1,-1),8)])); story += [t, Spacer(1,.8*cm), Paragraph("Nota metodológica",st["H2x"]), p(d["methodology"],st["Bodyx"])]
    if d["scope_details"]:
        story.append(Paragraph("Componentes incluídos",st["H2x"])); story.extend(Paragraph("• "+txt(x),st["Bodyx"]) for x in d["scope_details"])
    story += [p("Classificação baseada somente nas evidências de código e configuração inspecionadas. Itens sem evidência suficiente permanecem como não verificados.",st["Smallx"]), PageBreak(), Paragraph("Resumo executivo",st["H1x"])]
    counts = Counter({s:0 for s in SEV})
    for f in d["findings"]: counts[severity(f["severity"])] += 1
    rows = [[p("Severidade",st["Smallx"]),p("Quantidade",st["Smallx"])]] + [[p(s.capitalize(),st["Smallx"]),p(counts[s],st["Smallx"])] for s in SEV] + [[p("Total",st["Smallx"]),p(len(d["findings"]),st["Smallx"])]]
    t = Table(rows,colWidths=[5.2*cm,2.5*cm]); t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),PALE),("BACKGROUND",(0,-1),(-1,-1),PALE),("GRID",(0,0),(-1,-1),.4,BORDER),("ALIGN",(1,0),(1,-1),"CENTER"),("VALIGN",(0,0),(-1,-1),"MIDDLE"),("LEFTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)])); story += [t, Spacer(1,.25*cm), p(f"Foram confirmados {len(d['findings'])} achado(s). Consulte cobertura e limitações para interpretar o resultado.",st["Bodyx"])]
    if d["coverage"]: story.append(p("Cobertura: "+" | ".join(f"{k}: {v}" for k,v in d["coverage"].items()),st["Smallx"]))
    with tempfile.TemporaryDirectory(prefix="devexcellence-pdf-") as td:
        donut,bars=charts(d,Path(td)); images=Table([[Image(str(donut),width=7*cm,height=5.6*cm),Image(str(bars),width=9*cm,height=5.6*cm)]],colWidths=[7.4*cm,9.2*cm]); images.setStyle(TableStyle([("VALIGN",(0,0),(-1,-1),"MIDDLE"),("LEFTPADDING",(0,0),(-1,-1),0),("RIGHTPADDING",(0,0),(-1,-1),0)])); story.append(images)
        story.append(Paragraph("Legenda de severidade",st["H2x"])); chips=[]
        for s in SEV:
            chip=Table([[Paragraph(s.capitalize(),ParagraphStyle("chip"+s,parent=st["Smallx"],textColor=colors.white,fontName="Helvetica-Bold",alignment=TA_CENTER))]],colWidths=[2.5*cm]); chip.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),colors.HexColor(COLORS[s])),("LEFTPADDING",(0,0),(-1,-1),5),("RIGHTPADDING",(0,0),(-1,-1),5),("TOPPADDING",(0,0),(-1,-1),4),("BOTTOMPADDING",(0,0),(-1,-1),4)])); chips.append(chip)
        story.append(Table([chips],colWidths=[3*cm]*len(chips))); story.append(Paragraph("Pontos fortes",st["StrongH1"]))
        if d["strengths"]:
            for x in d["strengths"]:
                title2=x.get("title","Controle verificado") if isinstance(x,dict) else str(x); loc=x.get("location","") if isinstance(x,dict) else ""; ev=x.get("evidence","") if isinstance(x,dict) else ""
                story.append(Paragraph("• <b>"+txt(title2)+"</b>",st["Bodyx"]))
                if loc or ev: story.append(p("Evidência: "+" ".join(z for z in (loc,ev) if z),st["Smallx"]))
        else: story.append(p("Nenhum ponto forte documentado com evidência suficiente.",st["Bodyx"]))
        story.append(Paragraph("Pontos fracos e riscos centrais",st["H1x"])); story.extend(p("• "+x,st["Bodyx"]) for x in d["weaknesses"])
        if not d["weaknesses"]: story.append(p("Nenhum ponto fraco adicional registrado além dos achados detalhados.",st["Bodyx"]))
        story.append(Paragraph("Achados detalhados",st["H1x"]))
        if d["findings"]:
            detail=[[p("Severidade",st["Smallx"]),p("Arquivo:linha",st["Smallx"]),p("Descrição e evidência",st["Smallx"])]]
            for f in d["findings"]:
                s=severity(f["severity"]); cs=ParagraphStyle("sev"+s,parent=st["Smallx"],textColor=colors.white,fontName="Helvetica-Bold",alignment=TA_CENTER); chip=Table([[Paragraph(s.capitalize(),cs)]],colWidths=[2*cm]); chip.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),colors.HexColor(COLORS[s])),("LEFTPADDING",(0,0),(-1,-1),4),("RIGHTPADDING",(0,0),(-1,-1),4),("TOPPADDING",(0,0),(-1,-1),4),("BOTTOMPADDING",(0,0),(-1,-1),4)]))
                desc=f"<b>{txt(f.get('title',f['category']))}</b><br/>Categoria: {txt(f['category'])}<br/>{txt(f['description'])}<br/><b>Explorabilidade:</b> {txt(f['exploitability'])}<br/><b>Trecho:</b><br/><font name='Courier'>{txt(f['code'])}</font>"
                if f.get("conditions"): desc += "<br/><b>Condições:</b> "+txt(f["conditions"])
                detail.append([chip,p(f"{f['file']}:{f['line']}",st["Smallx"]),Paragraph(desc,st["Smallx"])])
            table=LongTable(detail,colWidths=[2.35*cm,4*cm,10.15*cm],repeatRows=1); table.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),PALE),("GRID",(0,0),(-1,-1),.35,BORDER),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),5),("RIGHTPADDING",(0,0),(-1,-1),5),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)])); story.append(table)
        else: story.append(p("Nenhum achado foi confirmado no escopo e nas evidências disponíveis.",st["Bodyx"]))
        story.append(Paragraph("Recomendações priorizadas",st["H1x"]))
        for r in d["recommendations"]:
            if isinstance(r,dict): story += [Paragraph(f"<b>{txt(r.get('priority','P3'))} - {txt(r.get('title','Recomendação'))}</b>",st["H2x"]),p(r.get("description",""),st["Bodyx"])]
            else: story.append(p(r,st["Bodyx"]))
        story.append(PageBreak()); story.append(Paragraph("ISSUES PARA O GITHUB",st["H1x"])); story.append(p("Issues completas em Markdown, prontas para copiar e colar. Somente achados acionáveis confirmados geram issues.",st["Bodyx"]))
        if d["issues"]:
            for i,issue in enumerate(d["issues"],1):
                story.append(Paragraph(f"--- ISSUE {i} ---",st["IssueH"])); labels=issue["labels"]; labels=", ".join(labels) if isinstance(labels,list) else str(labels); story.append(p("Labels sugeridas: "+labels,st["Smallx"])); story.append(Preformatted(str(issue["body"]),st["CodeX"],maxLineLength=105)); story.append(p(f"--- FIM ISSUE {i} ---",st["Smallx"]))
        else: story.append(p("Nenhuma issue acionável: nenhum achado confirmado exige abertura de issue.",st["Bodyx"]))
        doc.build(story,onFirstPage=lambda c,d:footer(c,d,title),onLaterPages=lambda c,d:footer(c,d,title))

def main():
    ap=argparse.ArgumentParser(description=__doc__); ap.add_argument("--input",required=True,type=Path); ap.add_argument("--output",type=Path,default=Path("relatorio-auditoria-seguranca.pdf")); a=ap.parse_args()
    try:
        d=validate(json.loads(a.input.read_text(encoding="utf-8"))); build(d,a.output); print(json.dumps({"ok":True,"output":str(a.output),"findings":len(d["findings"]),"issues":len(d["issues"])},ensure_ascii=False)); return 0
    except Exception as exc: print(f"ERRO: {exc}",file=sys.stderr); return 1

if __name__ == "__main__": raise SystemExit(main())
