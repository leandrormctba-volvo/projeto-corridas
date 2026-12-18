"""Cria em img/pdf as fotos ja recortadas e escurecidas para o PDF.

Alguns leitores de PDF ignoram degrades transparentes e o texto ficaria ilegivel.
So precisa rodar de novo se trocar as fotos da capa, dos formatos ou do encerramento.
"""
from pathlib import Path
from PIL import Image

IMG = Path(__file__).parent / "img"
NOITE = (6, 36, 51)
# arquivo: foto, (largura, altura), posicao da foto em %, direcao, [(ponto, opacidade)...]
FOTOS = {
    "paisagem-capa": ("capa", (1600, 900), (50, 50), "h", [(0, .93), (.48, .6), (.78, 0)]),
    "paisagem-treino": ("treino", (800, 900), (50, 50), "v", [(.12, 0), (.58, .9)]),
    "paisagem-cidade": ("cidade", (800, 900), (50, 50), "v", [(.12, 0), (.58, .9)]),
    "paisagem-chegada": ("chegada", (1600, 900), (50, 50), "h", [(0, .93), (.48, .6), (.78, 0)]),
    "retrato-capa": ("capa", (430, 504), (78, 50), "v", [(.576, 0), (.985, 1)]),
    "retrato-treino": ("treino", (430, 382), (40, 40), "v", [(0, .05), (.48, .88)]),
    "retrato-cidade": ("cidade", (430, 382), (50, 60), "v", [(0, .05), (.48, .88)]),
    "retrato-chegada": ("chegada", (430, 764), (76, 50), "v", [(.1, .1), (.66, .94)]),
}


def opacidade(x, pontos):
    if x <= pontos[0][0]:
        return pontos[0][1]
    for (a, va), (b, vb) in zip(pontos, pontos[1:]):
        if x <= b:
            return va + (vb - va) * (x - a) / (b - a)
    return pontos[-1][1]


(IMG / "pdf").mkdir(exist_ok=True)
for saida, (foto, (w, h), (px, py), eixo, pontos) in FOTOS.items():
    z = 2.4 if w == 430 else 1.15
    w, h = round(w * z), round(h * z)
    m = Image.open(IMG / f"{foto}.jpg").convert("RGB")
    e = max(w / m.width, h / m.height)
    m = m.resize((max(w, round(m.width * e)), max(h, round(m.height * e))), Image.LANCZOS)
    x, y = round((m.width - w) * px / 100), round((m.height - h) * py / 100)
    m = m.crop((x, y, x + w, y + h))
    n = w if eixo == "h" else h
    masc = Image.new("L", (n, 1) if eixo == "h" else (1, n))
    masc.putdata([round(255 * opacidade(i / (n - 1), pontos)) for i in range(n)])
    m.paste(Image.new("RGB", (w, h), NOITE), (0, 0), masc.resize((w, h)))
    m.save(IMG / "pdf" / f"{saida}.jpg", quality=80, optimize=True)
    print(saida, m.size)
