"""Gera Orcamento-Projeto-Corridas.xlsx a partir de dados.js, com fórmulas editáveis."""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

AQUI = Path(__file__).parent
txt = (AQUI / "dados.js").read_text(encoding="utf-8").split("const DADOS =", 1)[1]
D = json.loads(txt.strip().rstrip(";"))
P, COL = D["portes"], "CDE"

ESCURO, AMARELO, CLARO = (PatternFill("solid", fgColor=c) for c in ("0C3349", "FFD21F", "EEF3F5"))
ENTRADA = Font(name="Arial", size=10, color="0000FF")
NORMAL, NEGRITO = Font(name="Arial", size=10), Font(name="Arial", size=10, bold=True)
TOPO = Font(name="Arial", size=10, bold=True, color="FFFFFF")
LINHA = Border(bottom=Side(style="thin", color="D9DCE1"))
RS, RS2 = '"R$" #,##0', '"R$" #,##0.00'

wb = Workbook()


def escreve(ws, ref, v, fonte=NORMAL, fmt=None, fundo=None):
    c = ws[ref]
    c.value, c.font, c.border = v, fonte, LINHA
    if fmt:
        c.number_format = fmt
    if fundo:
        c.fill = fundo


def titulo(ws, t, sub, larguras):
    ws["A1"], ws["A2"] = t, sub
    ws["A1"].font = Font(name="Arial", size=16, bold=True)
    ws["A2"].font = Font(name="Arial", size=10, color="5B616B")
    ws.sheet_view.showGridLines = False
    for k, w in larguras.items():
        ws.column_dimensions[k].width = w
    ws.page_setup.orientation, ws.page_setup.fitToHeight = "landscape", 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True


def cabecalho(ws, r, nomes):
    for k, n in zip("ABCDEF", nomes):
        escreve(ws, f"{k}{r}", n, TOPO, fundo=ESCURO)
        ws[f"{k}{r}"].alignment = Alignment(horizontal="left" if k in "AB" else "right", wrap_text=True)


# ---------- Valores: única aba com números digitados ----------
v = wb.active
v.title = "Valores"
titulo(v, "Valores de entrada", "Altere os números em azul. As outras abas recalculam sozinhas. Valores estimados, não são cotações.",
       {"A": 50, "B": 18, "C": 16, "D": 16, "E": 16, "F": 20})
cabecalho(v, 4, ["Premissa", "", "Valor"])
PREM = {}
for r, (k, nome, val, f) in enumerate([
    ("reserva", "Reserva para imprevistos", D["reserva"], "0%"),
    ("gestao", "Gestão do projeto", D["gestao"], "0%"),
    ("pagantes", "Participantes que pagam inscrição", D["pagantes"], "0%"),
    ("etapas", "Número de etapas (empresas) do circuito", D["circuito"]["etapas"], "0"),
    ("comum", "Custos comuns do circuito no ano", D["circuito"]["custoComum"], RS),
], 5):
    escreve(v, f"A{r}", nome)
    escreve(v, f"C{r}", val, ENTRADA, f)
    PREM[k] = f"Valores!$C${r}"
cabecalho(v, 11, ["Item", "Cobrança"] + [f"{p} pessoas" for p in P] + ["Economia no circuito"])
escreve(v, "A12", "Participantes", NEGRITO)
for k, p in zip(COL, P):
    escreve(v, f"{k}12", p, ENTRADA, "#,##0")
r, LIN = 13, {}
for g in D["grupos"]:
    for it in g["itens"]:
        escreve(v, f"A{r}", it["nome"])
        escreve(v, f"B{r}", "Por pessoa" if it["tipo"] == "pessoa" else "Total da prova")
        for k, x in zip(COL, it["v"]):
            escreve(v, f"{k}{r}", x, ENTRADA, RS2)
        escreve(v, f"F{r}", it["circ"], ENTRADA, "0%")
        LIN[it["nome"]] = r
        r += 1
v.freeze_panes = "A4"


# ---------- Orçamentos ----------
def orcamento(nome, circ):
    ws = wb.create_sheet(nome)
    titulo(ws, "Etapa do circuito" if circ else "Corrida da empresa", "Orçamento por número de participantes, em reais",
           {"A": 50, "B": 4, "C": 18, "D": 18, "E": 18})
    cabecalho(ws, 4, ["Item", ""] + [f"{p} pessoas" for p in P])
    r, subt = 5, []
    for g in D["grupos"]:
        cab, r = r, r + 1
        for it in g["itens"]:
            n = LIN[it["nome"]]
            escreve(ws, f"A{r}", it["nome"] + (" *" if it.get("ast") else ""))
            for k in COL:
                f = f"=Valores!{k}{n}" + (f"*Valores!{k}$12" if it["tipo"] == "pessoa" else "")
                escreve(ws, f"{k}{r}", f + (f"*(1-Valores!$F{n})" if circ else ""), fmt=RS)
            r += 1
        escreve(ws, f"A{cab}", g["nome"], NEGRITO, fundo=CLARO)
        for k in COL:
            escreve(ws, f"{k}{cab}", f"=SUM({k}{cab + 1}:{k}{r - 1})", NEGRITO, RS, CLARO)
        subt.append(cab)
    soma = {k: "+".join(f"{k}{s}" for s in subt) for k in COL}
    if circ:
        escreve(ws, f"A{r}", "Parte nos custos comuns do circuito")
        for k in COL:
            escreve(ws, f"{k}{r}", f"={PREM['comum']}/{PREM['etapas']}", fmt=RS)
            soma[k] += f"+{k}{r}"
        r += 1
    for rot, f, fonte, fundo in [
        ("Subtotal", lambda k: f"={soma[k]}", NEGRITO, None),
        ("Reserva para imprevistos", lambda k: f"={k}{r}*{PREM['reserva']}", NORMAL, None),
        ("Gestão do projeto", lambda k: f"=({k}{r}+{k}{r + 1})*{PREM['gestao']}", NORMAL, None),
        ("Total", lambda k: f"=SUM({k}{r}:{k}{r + 2})", NEGRITO, AMARELO),
        ("Custo por participante", lambda k: f"={k}{r + 3}/Valores!{k}$12", NORMAL, None),
    ]:
        i = ["Subtotal", "Reserva para imprevistos", "Gestão do projeto", "Total", "Custo por participante"].index(rot)
        escreve(ws, f"A{r + i}", rot, fonte, fundo=fundo)
        for k in COL:
            escreve(ws, f"{k}{r + i}", f(k), fonte, RS, fundo)
    ws[f"A{r + 6}"] = D["notaEstrutura"]
    ws[f"A{r + 6}"].font = NORMAL
    ws.merge_cells(f"A{r + 6}:E{r + 6}")
    ws[f"A{r + 6}"].alignment = Alignment(wrap_text=True, vertical="top")
    ws.row_dimensions[r + 6].height = 30
    ws.freeze_panes = "A5"
    return r + 3


TI, TC = orcamento("Corrida da empresa", False), orcamento("Etapa do circuito", True)

# ---------- Inscrições ----------
s = wb.create_sheet("Inscrições")
titulo(s, "Investimento da empresa por valor de inscrição", "Custo total menos receita de inscrições, sem patrocínio. Altere os valores em azul.",
       {"A": 44, "B": 16, "C": 18, "D": 18, "E": 18})
r = 4
for aba, tot in (("Corrida da empresa", TI), ("Etapa do circuito", TC)):
    cabecalho(s, r, [aba, "Inscrição"] + [f"{p} pessoas" for p in P])
    for x in D["inscricoes"]:
        r += 1
        escreve(s, f"A{r}", "Investimento da empresa")
        escreve(s, f"B{r}", x, ENTRADA, RS)
        for k in COL:
            escreve(s, f"{k}{r}", f"='{aba}'!{k}{tot}-Valores!{k}$12*{PREM['pagantes']}*$B{r}", fmt=RS)
    r += 1
    escreve(s, f"A{r}", "Inscrição para a prova se pagar", NEGRITO, fundo=AMARELO)
    escreve(s, f"B{r}", None, fundo=AMARELO)
    for k in COL:
        escreve(s, f"{k}{r}", f"='{aba}'!{k}{tot}/(Valores!{k}$12*{PREM['pagantes']})", NEGRITO, RS, AMARELO)
    r += 3

wb.move_sheet("Valores", 3)
wb.active = 0
for ws in wb:
    ws.sheet_view.tabSelected = ws.title == "Corrida da empresa"
wb.save(AQUI / "Orcamento-Projeto-Corridas.xlsx")
print("Planilha gerada. Totais nas linhas", TI, TC)
