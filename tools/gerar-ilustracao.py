"""
Gera assets/ilustracao.svg: cena isométrica original (livros, notebook,
lápis, mochila, controle e nuvem) nas cores do Figma.

Rode com: python3 tools/gerar-ilustracao.py
"""
import math
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "ilustracao.svg"
CX, CY, S = 268, 262, 1.0
COS, SIN = math.cos(math.radians(30)), math.sin(math.radians(30))


def iso(x, y, z):
    """Projeção isométrica: x vai para a direita-baixo, y para a esquerda-baixo, z sobe."""
    return (CX + (x - y) * COS * S, CY + (x + y) * SIN * S - z * S)


def poly(points, fill, extra=""):
    pts = " ".join(f"{px:.1f},{py:.1f}" for px, py in points)
    return f'<polygon points="{pts}" fill="{fill}"{extra}/>'


def box(x, y, z, w, d, h, top, left, right):
    """Caixa com as três faces visíveis."""
    t = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)]
    l = [iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)]
    r = [iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)]
    return poly(l, left) + poly(r, right) + poly(t, top)


def book(x, y, z, w, d, h, cover, cover_dark, pages="#eef0fa", pages_line="#d9ddf2"):
    """Livro: capa em cima e na lombada (esquerda), folhas na lateral direita."""
    out = box(x, y, z, w, d, h, cover, cover_dark, cover_dark)
    inset = 3
    face = [iso(x + w, y + inset, z + h - 3), iso(x + w, y + d, z + h - 3),
            iso(x + w, y + d, z + 3), iso(x + w, y + inset, z + 3)]
    out += poly(face, pages)
    for k in (0.35, 0.65):  # linhas das páginas
        zz = z + 3 + (h - 6) * k
        a, b = iso(x + w, y + inset + 2, zz), iso(x + w, y + d - 1, zz)
        out += f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{pages_line}" stroke-width="1"/>'
    face2 = [iso(x + inset, y + d, z + h - 3), iso(x + w, y + d, z + h - 3),
             iso(x + w, y + d, z + 3), iso(x + inset, y + d, z + 3)]
    out += poly(face2, pages)
    return out


parts = []

# Plataforma
parts.append('<ellipse cx="268" cy="300" rx="236" ry="104" fill="#1d2a86" opacity=".55"/>')
parts.append('<ellipse cx="268" cy="290" rx="236" ry="104" fill="#f5f5f5"/>')
parts.append('<ellipse cx="268" cy="290" rx="236" ry="104" fill="url(#plat)"/>')

# Sombra da pilha
parts.append('<ellipse cx="282" cy="292" rx="118" ry="44" fill="#d9dbe8" opacity=".8"/>')

# Pilha de livros (de baixo para cima)
parts.append(book(-70, -50, 0, 150, 100, 22, "#1b2370", "#141a55"))
parts.append(book(-60, -46, 22, 136, 92, 20, "#4a5bd4", "#3846b0"))
parts.append(book(-66, -40, 42, 142, 86, 18, "#ffffff", "#d7dbef", pages="#f3f4fb"))
parts.append(book(-52, -44, 60, 124, 90, 20, "#2f3fbf", "#24319a"))

# Notebook em cima dos livros
base_z = 80
parts.append(box(-30, -26, base_z, 92, 62, 5, "#3a3f5c", "#23273b", "#2b2f45"))
parts.append(box(-24, -20, base_z + 5, 80, 46, 0.1, "#2b2f45", "#2b2f45", "#2b2f45"))  # teclado
# Tela (em pé na borda de trás, levemente inclinada)
tilt = 10
scr = [iso(-30, -26, base_z + 5), iso(62, -26, base_z + 5), iso(62, -26 - tilt, base_z + 70), iso(-30, -26 - tilt, base_z + 70)]
parts.append(poly(scr, "#23273b"))
inner = [iso(-25, -26.5, base_z + 10), iso(57, -26.5, base_z + 10), iso(57, -26 - tilt + 1, base_z + 65), iso(-25, -26 - tilt + 1, base_z + 65)]
parts.append(poly(inner, "url(#screen)"))
# Linhas de "código" na tela
for i, (start, length, color) in enumerate([(0, 40, "#f29b6c"), (8, 52, "#9aa6ff"), (8, 30, "#ffffff"), (0, 46, "#9aa6ff"), (8, 24, "#f29b6c")]):
    zz = base_z + 56 - i * 9
    tt = tilt * (zz - base_z - 5) / 65
    a = iso(-18 + start, -26.6 - tt, zz)
    b = iso(-18 + start + length, -26.6 - tt, zz)
    parts.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{color}" stroke-width="3" stroke-linecap="round" opacity=".95"/>')

# Lápis gigante (atrás, à direita)
px0, py_top, py_bot, pw = 430, 52, 262, 36
parts.append(f'<ellipse cx="{px0}" cy="{py_bot}" rx="{pw/2+6}" ry="8" fill="#d9dbe8"/>')
parts.append(f'<rect x="{px0-pw/2}" y="{py_top+40}" width="{pw}" height="{py_bot-py_top-40}" fill="#e8622f"/>')
parts.append(f'<rect x="{px0-pw/2}" y="{py_top+40}" width="{pw/3}" height="{py_bot-py_top-40}" fill="#f28a56"/>')
parts.append(f'<rect x="{px0+pw/6}" y="{py_top+40}" width="{pw/3}" height="{py_bot-py_top-40}" fill="#c94d1f"/>')
parts.append(f'<rect x="{px0-pw/2}" y="{py_bot-34}" width="{pw}" height="12" fill="#f5f5f5"/>')
parts.append(f'<rect x="{px0-pw/2}" y="{py_bot-22}" width="{pw}" height="22" fill="#e8622f"/>')
parts.append(f'<ellipse cx="{px0}" cy="{py_bot}" rx="{pw/2}" ry="7" fill="#c94d1f"/>')
parts.append(poly([(px0-pw/2, py_top+40), (px0+pw/2, py_top+40), (px0, py_top)], "#f6d2b0"))
parts.append(poly([(px0-pw/2, py_top+40), (px0-pw/6, py_top+40), (px0, py_top)], "#fbe3cc"))
parts.append(poly([(px0-7, py_top+14), (px0+7, py_top+14), (px0, py_top)], "#2b2f45"))

# Mochila (à esquerda)
bx, by = 96, 196
parts.append(f'<ellipse cx="{bx+30}" cy="{by+76}" rx="40" ry="9" fill="#d9dbe8"/>')
parts.append(f'<path d="M{bx+14} {by+6} q16 -22 32 0" fill="none" stroke="#c94d1f" stroke-width="6" stroke-linecap="round"/>')
parts.append(f'<rect x="{bx}" y="{by}" width="62" height="76" rx="22" fill="#f08a4b"/>')
parts.append(f'<rect x="{bx}" y="{by}" width="20" height="76" rx="10" fill="#f6a774" opacity=".6"/>')
parts.append(f'<rect x="{bx+10}" y="{by+38}" width="44" height="32" rx="10" fill="#d96b30"/>')
parts.append(f'<rect x="{bx+24}" y="{by+46}" width="16" height="4" rx="2" fill="#f6c19c"/>')
parts.append(f'<rect x="{bx+12}" y="{by+16}" width="38" height="5" rx="2.5" fill="#d96b30"/>')

# Controle de videogame (frente, à esquerda)
gx, gy = 150, 316
parts.append(f'<ellipse cx="{gx+36}" cy="{gy+22}" rx="44" ry="8" fill="#d9dbe8"/>')
parts.append(f'<path d="M{gx} {gy+8} q0 -16 18 -16 h36 q18 0 18 16 l4 12 q2 10 -8 10 q-6 0 -10 -7 l-4 -5 h-36 l-4 5 q-4 7 -10 7 q-10 0 -8 -10 z" fill="#1b2370"/>')
parts.append(f'<rect x="{gx+12}" y="{gy+2}" width="14" height="4" rx="2" fill="#9aa6ff"/><rect x="{gx+17}" y="{gy-3}" width="4" height="14" rx="2" fill="#9aa6ff"/>')
parts.append(f'<circle cx="{gx+52}" cy="{gy+1}" r="3" fill="#f29b6c"/><circle cx="{gx+59}" cy="{gy+7}" r="3" fill="#ffffff"/>')
parts.append(f'<path d="M{gx+36} {gy-8} q4 -20 28 -26" fill="none" stroke="#1b2370" stroke-width="3" stroke-linecap="round"/>')

# Nuvem (flutuando)
parts.append('<g class="cloud"><path d="M70 92 q-2 -24 22 -26 q8 -22 34 -14 q22 -10 32 14 q22 2 18 26 z" fill="#ffffff"/>'
             '<path d="M70 92 h106 q-2 6 -8 6 h-92 q-6 0 -6 -6z" fill="#dfe3f7"/></g>')

# Brilhos
for x, y, r, o in [(500, 120, 3, .7), (60, 210, 2.5, .5), (392, 28, 2, .6), (200, 40, 2, .45), (520, 300, 2.5, .4)]:
    parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity="{o}"/>')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 410" width="540" height="410" role="img" aria-labelledby="t">
<title id="t">Ilustração: pilha de livros com notebook, lápis, mochila e controle de videogame</title>
<defs>
  <radialGradient id="plat" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9eaf3"/></radialGradient>
  <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3445c0"/><stop offset="1" stop-color="#1d2a86"/></linearGradient>
</defs>
{"".join(parts)}
</svg>
'''
OUT.write_text(svg, encoding="utf-8")
print(f"ok: {OUT} ({len(svg)} bytes)")
