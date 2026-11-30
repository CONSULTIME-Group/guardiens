"""Guide pratique par race (PDF A4) : pages de conseils puis fiche de garde.

Usage : python3 guide.py <slug> [<slug> ...]
"""
import sys
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from fiche_garde import build as draw_fiche, wrap, INK, MUTED, LINE, VERSION, M, W, H
from data_all import BREEDS, GUIDES


def build_guide(slug):
    b, g = BREEDS[slug], GUIDES[slug]
    out = f"guide-{slug}-guardiens.pdf"
    c = canvas.Canvas(out, pagesize=A4)
    c.setTitle(f"{g['titre']} : guide pratique · Guardiens")
    c.setSubject(g["sous_titre"])
    c.setAuthor("Guardiens.fr")
    state = {"y": 0, "page": 0}
    total = 4

    def footer():
        c.setStrokeColor(INK)
        c.setLineWidth(0.6)
        c.line(M, M + 22, W - M, M + 22)
        c.setFont("Out", 8)
        c.setFillColor(MUTED)
        c.drawString(M, M + 10, f"Guide offert par Guardiens.fr, la plateforme gratuite de garde de maison et d'entraide près de chez soi · version du {VERSION}")
        c.drawString(M, M, f"Fiche complète et sources : guardiens.fr/races/{b['fiche']}")
        c.drawRightString(W - M, M, f"page {state['page']} sur {total}")

    def new_page(first=False):
        if state["page"]:
            footer()
            c.showPage()
        state["page"] += 1
        y = H - M - 6
        c.setFillColor(INK)
        if first:
            c.setFont("Play", 26)
            c.drawString(M, y, g["titre"])
            c.setFont("OutB", 13)
            c.drawRightString(W - M, y + 4, "guardiens")
            y -= 18
            c.setFont("Out", 10)
            c.setFillColor(MUTED)
            c.drawString(M, y, g["sous_titre"])
            y -= 12
        else:
            c.setFont("OutB", 11)
            c.drawRightString(W - M, y, "guardiens")
            c.setFont("Out", 9)
            c.setFillColor(MUTED)
            c.drawString(M, y, g["titre"] + " · guide pratique")
            y -= 8
        c.setStrokeColor(INK)
        c.setLineWidth(0.6)
        c.line(M, y, W - M, y)
        state["y"] = y - 24

    def need(h):
        if state["y"] - h < M + 40:
            new_page()

    new_page(first=True)
    # Encadré en bref
    vw = W - 2 * M - 120 - 12
    rows = [(k, wrap(c, v, "Out", 10, vw) or [""]) for k, v in g["bref"]]
    box_h = 16 * sum(len(ls) for _, ls in rows) + 14
    y = state["y"]
    c.setFillColor(LINE)
    c.setFillAlpha(0.18)
    c.roundRect(M, y - box_h + 12, W - 2 * M, box_h, 6, fill=1, stroke=0)
    c.setFillAlpha(1)
    c.setFillColor(INK)
    yy = y
    for k, ls in rows:
        c.setFont("OutB", 10)
        c.drawString(M + 12, yy, k)
        c.setFont("Out", 10)
        for ln in ls:
            c.drawString(M + 120, yy, ln)
            yy -= 16
    state["y"] = y - box_h - 8

    for title, items in g["sections"]:
        need(60)
        c.setFillColor(INK)
        c.setFont("Play", 15)
        c.drawString(M, state["y"], title)
        state["y"] -= 18
        for it in items:
            head, sep, rest = it.partition(" : ")
            lines_w = W - 2 * M - 12
            if sep and len(head) < 40:
                hw = c.stringWidth(head + " : ", "OutB", 10)
                first = wrap(c, rest, "Out", 10, lines_w - hw)
                firstline = first[0] if first else ""
                remaining = rest[len(firstline):].strip()
                more = wrap(c, remaining, "Out", 10, lines_w) if remaining else []
                need(14 * (1 + len(more)) + 4)
                y = state["y"]
                c.setFont("Out", 10)
                c.drawString(M, y, "·")
                c.setFont("OutB", 10)
                c.drawString(M + 12, y, head + " :")
                c.setFont("Out", 10)
                c.drawString(M + 12 + hw, y, firstline)
                y -= 14
                for ln in more:
                    c.drawString(M + 12, y, ln)
                    y -= 14
            else:
                ls = wrap(c, it, "Out", 10, lines_w)
                need(14 * len(ls) + 4)
                y = state["y"]
                c.setFont("Out", 10)
                c.drawString(M, y, "·")
                for ln in ls:
                    c.drawString(M + 12, y, ln)
                    y -= 14
            state["y"] = y - 3
        state["y"] -= 10

    need(14 * (len(g["sources"]) + 1))
    c.setFont("OutB", 8.5)
    c.setFillColor(MUTED)
    c.drawString(M, state["y"], "Sources")
    state["y"] -= 11
    c.setFont("Out", 8)
    for s in g["sources"]:
        c.drawString(M, state["y"], s)
        state["y"] -= 10
    footer()
    c.showPage()
    state["page"] += 1
    draw_fiche(slug, c=c, page_note=f"page {state['page']} sur {total}")
    state["page"] += 1
    draw_gardien(c, b, g["gardien"], f"page {state['page']} sur {total}")
    c.save()
    return out, state["page"]


def draw_gardien(c, b, gd, page_note):
    from reportlab.graphics.barcode import qr
    from reportlab.graphics.shapes import Drawing
    from reportlab.graphics import renderPDF
    y = H - M - 6
    c.setFillColor(INK)
    _t = f"Fiche gardien · {b['nom']}"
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
    c.drawString(M, y, gd["intro"])
    y -= 10
    c.setStrokeColor(INK)
    c.setLineWidth(0.6)
    c.line(M, y, W - M, y)
    y -= 22
    for title, items in gd["sections"]:
        c.setFillColor(INK)
        c.setFont("Play", 13.5)
        c.drawString(M, y, title)
        y -= 15
        for it in items:
            head, sep, rest = it.partition(" : ")
            c.setFont("Out", 9.5)
            c.drawString(M, y, "·")
            if sep and len(head) < 30:
                hw = c.stringWidth(head + " : ", "OutB", 9.5)
                c.setFont("OutB", 9.5)
                c.drawString(M + 12, y, head + " :")
                ls = wrap(c, rest, "Out", 9.5, W - 2 * M - 12 - hw)
                first = ls[0] if ls else ""
                c.setFont("Out", 9.5)
                c.drawString(M + 12 + hw, y, first)
                y -= 12.5
                more = rest[len(first):].strip()
                for ln in wrap(c, more, "Out", 9.5, W - 2 * M - 12) if more else []:
                    c.drawString(M + 12, y, ln)
                    y -= 12.5
            else:
                for ln in wrap(c, it, "Out", 9.5, W - 2 * M - 12):
                    c.drawString(M + 12, y, ln)
                    y -= 12.5
            y -= 2
        y -= 6
    # Carnet de bord
    c.setFillColor(INK)
    c.setFont("Play", 13.5)
    c.drawString(M, y, "Carnet de bord")
    c.setFont("Out", 8.5)
    c.setFillColor(MUTED)
    c.drawRightString(W - M, y, "une ligne par jour, une photo envoyée au propriétaire comme convenu")
    y -= 10
    c2, c3 = b.get("carnet", ("Repas", "Sorties"))
    cols = [("Jour", 52), (c2, 92), (c3, 92), ("Observations", W - 2 * M - 236)]
    top = y
    row_h = 24
    bottom_limit = M + 70
    n = int((top - 16 - bottom_limit) // row_h)
    c.setStrokeColor(INK)
    c.setLineWidth(0.6)
    x = M
    c.setFillColor(INK)
    c.setFont("OutB", 9)
    for name, w in cols:
        c.drawString(x + 4, top - 12, name)
        x += w
    c.line(M, top - 16, W - M, top - 16)
    c.setStrokeColor(LINE)
    c.setLineWidth(0.5)
    yy = top - 16
    for _ in range(n):
        yy -= row_h
        c.line(M, yy, W - M, yy)
    x = M
    for name, w in cols[:-1]:
        x += w
        c.line(x, top, x, yy)
    # Pied
    fy = M + 40
    c.setStrokeColor(INK)
    c.setLineWidth(0.6)
    c.line(M, fy + 22, W - M, fy + 22)
    c.setFillColor(INK)
    c.setFont("OutB", 9.5)
    c.drawString(M, fy + 8, "Vous aimez les animaux ? Devenez gardien sur guardiens.fr.")
    c.setFont("Out", 9.5)
    c.drawString(M, fy - 4, "Des annonces de garde près de chez vous, des maisons et des animaux à découvrir.")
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
    c.setFont("Out", 8)
    c.setFillColor(MUTED)
    c.drawRightString(W - M, fy + 26, page_note)
    c.showPage()


if __name__ == "__main__":
    for s in sys.argv[1:]:
        print(build_guide(s))
