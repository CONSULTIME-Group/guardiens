import re, sys, json
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib
LOT = importlib.import_module(sys.argv[1] if len(sys.argv) > 1 else "lotA")
import data_all as D

SRC_PDSA_HEAT = "PDSA, premiers gestes en cas de coup de chaleur"
def art(s):
    c = s["court"]
    return ("l'", "de l'") if c[0].lower() in "aeiouyâàéèêîôû" else ("le ", "du ")

def fiche_md(s):
    LE, DE = art(s)
    cap = s["nom"]
    rows = [("Origine", s["origine"]), ("Groupe FCI", s["groupe"]), ("Taille", s["taille"])]
    if s.get("poids"): rows.append(("Poids", s["poids"]))
    rows += [("Caractère", s["carac"][0].split(" : ",1)[1].rstrip(".") if False else s["reperes"][1].split(".")[0]), ("Espérance de vie", f'{s["longev"]} ans en médiane' if s["longev"] else "Race absente du tableau Dogs Trust 2024 (médiane des chiens de race : 12,7 ans)")]
    table = "| Point | En bref |\n|---|---|\n" + "\n".join(f"| {a} | {b} |" for a, b in rows)
    lead = f'**{s["intro"]} Taille : {s["taille"][0].lower()+s["taille"][1:]}, selon le standard FCI n° {s["std"]}.**' if not s["longev"] else f'**{s["intro"]} Il vit en médiane {s["longev"]} ans d\'après la grande étude britannique de 2024 sur la longévité des races ({s["taille"][0].lower()+s["taille"][1:] if not s["taille"].startswith("Poids") else s["taille"][0].lower()+s["taille"][1:]}, selon le standard FCI n° {s["std"]}).**'
    sizep = f'Le standard FCI n° {s["std"]} indique : {s["taille"][0].lower()+s["taille"][1:]}.' + (f' Poids : {s["poids"][0].lower()+s["poids"][1:]}.' if s.get("poids") else "")
    garde = "\n".join(f"{i+1}. {g}" for i, g in enumerate(s["garde"]))
    faq = "\n\n".join(f"**{q}**\n\n{a}" for q, a in s["faq"])
    src = [f'- [Standard FCI n° {s["std"]}, {s["nom"].lower()}]({s["stdurl"]})', f'- [Dogs Trust, longévité de 155 races (McMillan et al., Scientific Reports, 2024)]({LOT.DT})']
    if s["heat"]: src.append(f'- [{SRC_PDSA_HEAT}]({LOT.HEAT})')
    for lab, u in s.get("extra_src", []): src.append(f'- [{lab}]({u})')
    src.append("- [Service-public.fr, avoir un chien ou un chat : règles et certificat d'engagement](https://www.service-public.gouv.fr/particuliers/vosdroits/F31855)")
    return f"""{lead}

{table}

## {cap} : quel caractère ?

{s["intro"]}

""" + "\n".join(f"- {c}" for c in s["carac"]) + f"""

Chaque chien reste un individu : décrivez au gardien des faits, comme sa façon de saluer, ses réactions aux croisements et les absences qu'il a déjà vécues.

## Taille et poids {DE}{s["court"]}

{sizep}

## Espérance de vie {DE}{s["court"]}

{(f'L\'étude Dogs Trust publiée en 2024 (584 734 chiens au Royaume-Uni, McMillan et al.) donne une espérance de vie médiane de {s["longev"]} ans, {s["ldiff"]}.') if s["longev"] else ("L'étude Dogs Trust publiée en 2024 (584 734 chiens au Royaume-Uni, McMillan et al.) donne une médiane de 12,7 ans pour l'ensemble des chiens de race. " + s["lnote"])}

{s["sante"]}

## Faire garder un {s["court"]} à domicile

Chez lui, {LE}{s["court"]} garde ses repères, ses promenades et son rythme. Pour la garde :

{garde}

Sur Guardiens, vous publiez votre annonce et les gardiens à proximité la reçoivent et vous proposent leur aide. Vous échangez avec eux, puis vous choisissez. Une rencontre avant la garde reste possible, si vous le souhaitez tous les deux. Guardiens est gratuit.

## Questions fréquentes sur {LE}{s["court"]}

:::faq
{faq}
:::

## Sources

""" + "\n".join(src) + "\n"

def guide_entry(s):
    bref = [("Origine", f'{s["origine"]}, {s["groupe"].lower()}'), ("Taille", s["taille"][0].lower()+s["taille"][1:] if not s.get("poids") else f'{s["taille"][0].lower()+s["taille"][1:]} ; {s["poids"][0].lower()+s["poids"][1:]}'),
            ("Caractère", s["reperes"][1].split(". Espérance")[0].rstrip(".")), ("Espérance de vie", f'{s["longev"]} ans en médiane (Dogs Trust, 2024)' if s["longev"] else "médiane des chiens de race : 12,7 ans (Dogs Trust, 2024)"),
            ("Besoins", s["reperes"][2].replace("Points d'attention pendant une garde : ", "").rstrip(".")), ("Entretien", s["soigner"][0].split(" : ",1)[1].rstrip("."))]
    src = D.SRC_CHIEN + [f'Standard FCI n° {s["std"]}, {s["nom"].lower()}', D.SRC_DT, D.SRC_EDUC, D.SRC_WSAVA] + ([SRC_PDSA_HEAT] if s["heat"] else []) + [l for l, u in s.get("extra_src", [])]
    return D.dog(s["slug"], s["nom"], s["court"], s["fiche"], s["reperes"], s["consignes"], s["alertes"], bref, s["adopter"], s["educ"], s["sortir"], s["soigner"], s["occup"], src, s["quotidien"], s["observer"], s.get("nourrir_plus"))

def seo(s):
    t = f'{s["nom"]} : caractère, espérance de vie et garde'
    if s.get("seo_t"): return s["seo_t"], f'{s["nom"]} : caractère, espérance de vie et garde', (f'{s["nom"]} : {s["longev"]} ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.' if s["longev"] else f'{s["nom"]} : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous.')
    if len(t) > 48: t = f'{s["nom"]} : caractère et espérance de vie'
    if len(t) > 48: t = f'{s["nom"]} : caractère et garde'
    h1 = f'{s["nom"]} : caractère, espérance de vie et garde'
    d = f'{s["nom"]} : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous.' if not s["longev"] else f'{s["nom"]} : {s["longev"]} ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.'
    return t, h1, d

BAN = re.compile(r"(\u2014|\u2013|\bsans\b|\bjamais\b|\bne\b|\bn'|\bpas\b|\bplutôt\b|\baucun|\bnon\b|\bni\b|\bnul)", re.I)
def lint(txt, label):
    bad = [m.group(0) for m in BAN.finditer(txt)]
    if bad: print("LINT", label, sorted(set(bad)))
    return bad
if __name__ == "__main__":
    for s in LOT.SPECS:
        md = fiche_md(s)
        lint(md, s["slug"]+" fiche")
        lint(json.dumps(s, ensure_ascii=False), s["slug"]+" spec")
        t, h, d = seo(s)
        print(s["slug"], len(t), len(d))


def build_all():
    """Écrit les PDF (dossier courant), le SQL des fiches et les extraits TypeScript."""
    from guide import build_guide
    sql, ts_seo, ts_guides = [], [], []
    for s in LOT.SPECS:
        slug, b, g = guide_entry(s)
        D.BREEDS[slug], D.GUIDES[slug] = b, g
        build_guide(slug)
        md = fiche_md(s)
        sql.append(f"update breed_profiles set rich_content = $q${md}$q$, generated_at = now() where species = 'dog' and breed = '{s["key"].replace(chr(39), chr(39)*2)}';")
        t, h, d = seo(s)
        ts_seo.append(f'  "dog|{s["key"]}": {{\n    title: {json.dumps(t, ensure_ascii=False)},\n    h1: {json.dumps(h, ensure_ascii=False)},\n    description:\n      {json.dumps(d, ensure_ascii=False)},\n  }},')
        ts_guides.append(f'  "dog|{s["key"]}": {{ file: "guide-{slug}-guardiens.pdf", label: "{art(s)[1]}{s["court"]}" }},')
    open("lot.sql", "w").write("\n".join(sql))
    open("lot_seo.ts", "w").write("\n".join(ts_seo))
    open("lot_guides.ts", "w").write("\n".join(ts_guides))

if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "build":
    build_all()
