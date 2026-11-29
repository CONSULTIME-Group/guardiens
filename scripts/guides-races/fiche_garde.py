"""Fiche de garde par race (PDF A4, une page), style des modèles Guardiens.

Usage : python3 fiche_garde.py <slug> [<slug> ...]
"""
import sys
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

F = "/tmp/fnt"
pdfmetrics.registerFont(TTFont("Play", f"{F}/Playfair-700.ttf"))
pdfmetrics.registerFont(TTFont("Out", f"{F}/Outfit-Regular.ttf"))
pdfmetrics.registerFont(TTFont("OutB", f"{F}/Outfit-Bold.ttf"))

INK = HexColor("#1F1F1F")
MUTED = HexColor("#6B6B6B")
LINE = HexColor("#BDBDBD")
VERSION = "29/11/2026"

from data_all import BREEDS  # noqa: E402

W, H = A4
HAB_CHIEN = ["Repas (aliment, quantité, horaires) :", "Friandises autorisées :", "Sorties et promenades :", "Couchage, repos, pièces autorisées :", "Absences qu'il vit déjà bien :"]
M = 42  # marge


def wrap(c, text, font, size, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if c.stringWidth(t, font, size) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def build(slug, c=None, page_note=None):
    b = BREEDS[slug]
    out = f"fiche-garde-{slug}-guardiens.pdf"
    own = c is None
    if own:
        c = canvas.Canvas(out, pagesize=A4)
        c.setTitle(f"Fiche propriétaire {b['nom']} · Guardiens")
        c.setSubject(f"Fiche à remplir pour confier un {b['nom_court']} à un gardien")
        c.setAuthor("Guardiens.fr")
    y = H - M - 6

    # En-tête
    c.setFillColor(INK)
    _t = f"Fiche propriétaire · {b['nom']}"
    _fs = 24
    while c.stringWidth(_t, "Play", _fs) > W - 2 * M - 95:
        _fs -= 0.5
    c.setFont("Play", _fs)
    c.drawString(M, y, _t)
    c.setFont("OutB", 13)
    c.drawRightString(W - M, y + 4, "guardiens")
    y -= 18
    c.setFont("Out", 9.5)
    c.setFillColor(MUTED)
    c.drawString(M, y, "Vos consignes, à remplir avant le départ et à laisser au gardien.")
    y -= 16
    c.setFillColor(INK)
    c.setFont("Out", 10)
    c.drawString(M, y, b.get("nom_label", "Nom") + " : ................................................   Âge : ..............   Dates de la garde : .............................................")
    y -= 10
    c.setStrokeColor(INK)
    c.setLineWidth(0.6)
    c.line(M, y, W - M, y)
    y -= 22

    def h2(t):
        nonlocal y
        c.setFillColor(INK)
        c.setFont("Play", 14)
        c.drawString(M, y, t)
        y -= 16

    def bullet(t, size=9.5):
        nonlocal y
        c.setFont("Out", size)
        for i, ln in enumerate(wrap(c, t, "Out", size, W - 2 * M - 12)):
            if i == 0:
                c.drawString(M, y, "·")
            c.drawString(M + 12, y, ln)
            y -= 12.5

    def field(label, lines=1):
        nonlocal y
        c.setFont("OutB", 9.5)
        c.setFillColor(INK)
        c.drawString(M, y, label)
        lw = c.stringWidth(label, "OutB", 9.5) + 6
        c.setStrokeColor(LINE)
        c.setLineWidth(0.5)
        c.line(M + lw, y - 2, W - M, y - 2)
        y -= 21
        for _ in range(lines - 1):
            c.line(M, y - 2, W - M, y - 2)
            y -= 21

    def check(title, hint):
        nonlocal y
        c.setStrokeColor(INK)
        c.setLineWidth(0.7)
        c.rect(M, y - 2, 9, 9)
        c.setFont("OutB", 9.5)
        c.setFillColor(INK)
        c.drawString(M + 16, y, title)
        tw = c.stringWidth(title + " ", "OutB", 9.5)
        c.setFont("Out", 9)
        c.setFillColor(MUTED)
        lines = wrap(c, hint, "Out", 9, W - 2 * M - 16 - tw)
        c.drawString(M + 16 + tw, y, lines[0] if lines else "")
        y -= 12
        for ln in lines[1:]:
            c.drawString(M + 16, y, ln)
            y -= 12
        c.setStrokeColor(LINE)
        c.setLineWidth(0.5)
        c.line(M + 16, y - 6, W - M, y - 6)
        y -= 24
        c.setFillColor(INK)

    h2("Repères de la race")
    for r in b["reperes"]:
        bullet(r)
    y -= 6

    h2(b.get("habitudes_titre", "Ses habitudes"))
    for f in b.get("habitudes", HAB_CHIEN):
        field(f)
    y -= 4

    h2(b.get("points_titre", f"Points propres au {b['nom_court']}"))
    for t, hint in b["points"]:
        check(t, hint)
    y -= 2

    h2("Santé et contacts")
    field("Vétérinaire habituel :")
    field("Service de garde vétérinaire :")
    field("Traitements en cours :")
    field("Proche relais (nom, téléphone) :")
    y -= 2
    c.setFont("OutB", 9.5)
    c.drawString(M, y, "Appeler le vétérinaire tout de suite si :")
    y -= 13
    for s in b["alertes"]:
        bullet(s, 9)
    y -= 8
    h2("Notes pour le gardien")
    while y > M + 86:
        c.setStrokeColor(LINE)
        c.setLineWidth(0.5)
        c.line(M, y - 2, W - M, y - 2)
        y -= 21

    # Pied
    fy = M + 40
    c.setStrokeColor(INK)
    c.setLineWidth(0.6)
    c.line(M, fy + 22, W - M, fy + 22)
    c.setFillColor(INK)
    c.setFont("OutB", 9.5)
    c.drawString(M, fy + 8, "Publiez votre annonce de garde gratuitement sur guardiens.fr.")
    c.setFont("Out", 9.5)
    c.drawString(M, fy - 4, "Les gardiens proches de chez vous la reçoivent et vous proposent leur aide.")
    c.setFont("Out", 8)
    c.setFillColor(MUTED)
    c.drawString(M, fy - 17, f"Repères détaillés et sources : guardiens.fr/races/{b['fiche']}")
    c.drawString(M, fy - 27, f"Fiche offerte par Guardiens.fr, la plateforme gratuite de garde de maison et d'entraide près de chez soi · version du {VERSION}")
    q = qr.QrCodeWidget(f"https://guardiens.fr/races/{b['fiche']}")
    x0, y0, x1, y1 = q.getBounds()
    s = 46
    d = Drawing(s, s, transform=[s / (x1 - x0), 0, 0, s / (y1 - y0), 0, 0])
    d.add(q)
    renderPDF.draw(d, c, W - M - s, fy - 30)
    if page_note:
        c.setFont("Out", 8)
        c.setFillColor(MUTED)
        c.setFont("Out", 8)
    c.setFillColor(MUTED)
    c.drawRightString(W - M, fy + 26, page_note)
    c.showPage()
    if own:
        c.save()
    return out, y


if __name__ == "__main__":
    for s in sys.argv[1:]:
        out, y = build(s)
        print(out, "bas du contenu à", round(y), "(pied à", M + 62, ")")
