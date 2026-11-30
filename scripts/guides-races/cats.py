"""Générateur des fiches, guides PDF, SEO et SQL des chats (lot RACE9 E et suivants).
Usage (dans un dossier vide) : python3 /home/claude/guardiens/scripts/guides-races/cats.py lot_e build
"""
import re, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib
LOT = importlib.import_module(sys.argv[1] if len(sys.argv) > 1 else "lot_e")
import data_all as D

SERVICE = ("Service-public.fr, avoir un chien ou un chat : règles et certificat d'engagement", "https://www.service-public.gouv.fr/particuliers/vosdroits/F31855")
WSAVA = ("WSAVA, recommandations nutritionnelles mondiales", "https://wsava.org/global-guidelines/global-nutrition-guidelines/")


def art(s):
    c = s["court"]
    return ("l'", "de l'") if c[0].lower() in "aeiouâàéèêîôû" else ("le ", "du ")


def fiche_md(s):
    LE, DE = art(s)
    cap = s["nom"]
    short, lead_l, para, faq_l, ref = s["lg"]
    rows = [("Origine", s["origine"]), ("Gabarit", s["gabarit"]), ("Pelage", s["pelage"]),
            ("Caractère", s["carac"][0].split(" : ", 1)[1].rstrip(".") if False else "propre à chaque chat, voir ci-dessous"),
            ("Espérance de vie", short), ("Niveau de garde", "Modéré : habitudes à transmettre")]
    table = "| Point | En bref |\n|---|---|\n" + "\n".join(f"| {a} | {b} |" for a, b in rows)
    lead = f"**{s['intro']} {lead_l}**"
    carac = "\n".join(f"- {c}" for c in s["carac"])
    sante = "\n".join(f"- {c}" for c in s["sante_pts"])
    garde = "\n".join(f"{i+1}. {g}" for i, g in enumerate(s["garde"]))
    faq = [(f"Combien de temps vit {'un ' + s['court']} ?", faq_l)] + s["faq"] + [(f"Comment faire garder un {s['court']} pendant les vacances ?", LOT.VAC)]
    faq_t = "\n\n".join(f"**{q}**\n\n{a}" for q, a in faq)
    src = "\n".join(f"- [{l}]({u})" for l, u in s["src"] + [SERVICE])
    return f"""{lead}

{table}

## {cap} : quel caractère ?

{s['intro']}

{carac}

Chaque chat reste un individu : décrivez au gardien des faits, comme sa façon de saluer, ses coins préférés et les absences qu'il a déjà vécues.

## Espérance de vie et santé {DE}{s['court']}

{para}

{s['sante_txt']}

{sante}

## Faire garder un {s['court']} à domicile

Chez lui, {LE}{s['court']} garde ses repères, ses couchages et ses habitudes. Pour la garde :

{garde}

Sur Guardiens, vous publiez votre annonce et les gardiens à proximité la reçoivent et vous proposent leur aide. Vous échangez avec eux, puis vous choisissez. Une rencontre avant la garde reste possible, si vous le souhaitez tous les deux. Guardiens est gratuit.

## Questions fréquentes sur {LE}{s['court']}

:::faq
{faq_t}
:::

## Sources

{src}
"""


def guide_entry(s):
    short, lead_l, para, faq_l, ref = s["lg"]
    reperes = [f"{s['rep_trait']}.", f"{ref}", f"Points d'attention pendant une garde : {s['rep_att']}."]
    bref = [("Origine", s["origine"]), ("Gabarit", s["gabarit"]), ("Pelage", s["pelage"]), ("Espérance de vie", short),
            ("Besoins", s["besoins"]), ("Entretien", s["entretien"])]
    labels = [l for l, u in s["src"]] + [D.SRC_CHAT[0], D.SRC_CHAT[1], D.SRC_WSAVA]
    labels = list(dict.fromkeys(labels))
    slug, b, g = D.cat(s["slug"], s["nom"], s["court"], s["fiche"], reperes, s["consignes"], s["alertes"], bref, s["adopter"], s["vivre"], s["soigner"], s["occup"], labels, s["quotidien"], s["observer"])
    LE = art(s)[0]
    g["titre"] = (LE[0].upper() + LE[1:]) + s["court"]
    return slug, b, g


def seo(s):
    short, lead_l, para, faq_l, ref = s["lg"]
    nom = s["nom"]
    for t in (f"{nom} : caractère, espérance de vie et garde", f"{nom} : caractère et espérance de vie", f"{nom} : caractère et garde", f"{nom} : fiche et garde"):
        if len(t) <= 48: break
    h1 = f"{nom} : caractère, espérance de vie et garde"
    d = f"{nom} : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
    if len(d) > 155:
        d = f"{nom} : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous."
    if len(d) > 155:
        d = f"{nom} : gabarit selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous."
    return t, h1, d


BAN = re.compile(r"(\u2014|\u2013|\bsans\b|\bjamais\b|\bne\b|\bn'|\bpas\b|\bplutôt\b|\baucun|\bnon\b|\bni\b|\bnul)", re.I)
def lint(txt, label):
    bad = [m.group(0) for m in BAN.finditer(txt)]
    if bad: print("LINT", label, sorted(set(bad)))
    return bad


def build_all():
    from guide import build_guide
    sql, ts_seo, ts_guides = [], [], []
    for s in LOT.SPECS:
        slug, b, g = guide_entry(s)
        D.BREEDS[slug], D.GUIDES[slug] = b, g
        build_guide(slug)
        md = fiche_md(s)
        sql.append(f"update breed_profiles set rich_content = $q${md}$q$, generated_at = now() where species = 'cat' and breed = '{s['key'].replace(chr(39), chr(39)*2)}';")
        t, h, d = seo(s)
        ts_seo.append(f'  "cat|{s["key"]}": {{\n    title: {json.dumps(t, ensure_ascii=False)},\n    h1: {json.dumps(h, ensure_ascii=False)},\n    description:\n      {json.dumps(d, ensure_ascii=False)},\n  }},')
        ts_guides.append(f'  "cat|{s["key"]}": {{ file: "guide-{slug}-guardiens.pdf", label: "{art(s)[1]}{s["court"]}" }},')
    open("lot.sql", "w").write("\n".join(sql))
    open("lot_seo.ts", "w").write("\n".join(ts_seo))
    open("lot_guides.ts", "w").write("\n".join(ts_guides))


if __name__ == "__main__":
    for s in LOT.SPECS:
        md = fiche_md(s)
        lint(md, s["slug"] + " fiche")
        sl, b, g = guide_entry(s)
        lint(json.dumps([b, g], ensure_ascii=False), s["slug"] + " guide")
        t, h, d = seo(s)
        print(s["slug"], len(t), len(d), len(md))
    if len(sys.argv) > 2 and sys.argv[2] == "build":
        build_all()
