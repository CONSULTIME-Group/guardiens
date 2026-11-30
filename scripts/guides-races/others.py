"""Générateur des fiches, guides PDF, SEO et SQL des équidés, volailles et oiseaux (lot RACE9 G).
Usage (dans un dossier vide) : PYTHONDONTWRITEBYTECODE=1 python3 /home/claude/guardiens/scripts/guides-races/others.py build
"""
import re, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data_all as D

SERVICE_CC = ("Service-public.fr, avoir un chien ou un chat : règles et certificat d'engagement", "https://www.service-public.gouv.fr/particuliers/vosdroits/F31855")
IFCE = ("IFCE, identification des équidés et fichier SIRE (Infochevaux)", "https://infochevaux.ifce.fr/")
REDWINGS = ("Redwings, la colique du cheval", "https://redwings.org.uk/news-and-features/colic")
BHS = ("British Horse Society, reconnaître la colique (méthode REACT)", "https://bhs.org.uk/colic")
DON_HOOF = ("The Donkey Sanctuary, soins des sabots de l'âne", "https://www.thedonkeysanctuary.org.uk/for-owners/owners-resources/hoof-care")
DON_LAM = ("The Donkey Sanctuary, la fourbure de l'âne", "https://thedonkeysanctuary.org.uk/for-owners/owners-resources/laminitis-in-donkeys")
UFL = ("Université de Floride (IFAS), alimentation et santé des ânes", "https://ask.ifas.ufl.edu/publication/VM279")
RSPCA_CH = ("RSPCA, garder des poules : abri, enclos et prédateurs", "https://www.rspca.org.uk/adviceandwelfare/pets/chickens")
RVC_CH = ("Royal Veterinary College, soins des poules de compagnie (acariens, parasites)", "https://www.rvc.ac.uk/Media/Default/small-animal/documents/Caring-for-your-pet-chicken-fact-sheet-2018.pdf")
MIN_DECL = ("Ministère de l'Agriculture, déclarer la détention de volailles", "https://mesdemarches.agriculture.gouv.fr/demarches/particulier/effectuer-une-declaration-55/article/declarer-la-detention-de-volailles?id_rubrique=55")
MIN_BIO = ("Arrêté du 8 février 2016 relatif aux mesures de biosécurité (influenza aviaire)", "https://cote-dor.gouv.fr/contenu/telechargement/10489/95009/file/2016_02_08_am_biosecurite.pdf")
GREEN = ("Greenwell et Montrose, comportements anormaux du gris du Gabon (Journal of Veterinary Behavior, 2017)", "https://doi.org/10.1016/j.jveb.2017.06.005")
FDB = ("Veterinary Practice, comportement de destruction des plumes chez l'oiseau", "https://www.veterinary-practice.com/?p=122835")
CITES_DEAL = ("DEAL Guyane, changement de statut du perroquet gris du Gabon (annexe I CITES, annexe A UE)", "https://www.guyane.developpement-durable.gouv.fr/IMG/pdf/changement_statut_gris_du_gabon.pdf")
CITES_OCC = ("Préfecture d'Occitanie, propriétaires de perroquets gris du Gabon (certificats CIC)", "https://www.prefectures-regions.gouv.fr/occitanie/content/download/30804/210383/file/20170214_perroquet.pdf")

HAB = {
    "equide": ["Repas (foin, ration, quantités, horaires) :", "Eau et abri (point d'eau, box, abri de pré) :", "Pré, balade et soins quotidiens :", "Clôtures, compagnons de pré, consignes de sécurité :", "Maréchal, vétérinaire, vermifuge et vaccins à jour :"],
    "poule": ["Aliment et eau (type, quantité, horaires) :", "Poulailler (ouverture, fermeture le soir, nettoyage) :", "Enclos et parcours (clôtures, filet, zones) :", "Œufs (ramassage, usage, ce qui se jette) :", "Consignes du moment (influenza aviaire, bottes dédiées) :"],
    "oiseau": ["Repas (graines, fruits et légumes, quantités) :", "Volière ou cage (nettoyage, sorties) :", "Jouets et activités (rotation, favoris) :", "Température, lumière, calme (couverture le soir ?) :", "Documents (autorisation de détention, certificat, bague) :"],
}
CARNET = {"equide": ("Repas", "Pré et soins"), "poule": ("Repas", "Poulailler"), "oiseau": ("Repas", "Volière")}
NOURRIR = {
    "equide": ["Du fourrage (foin ou herbe) en quantité régulière : c'est la base de la ration d'un équidé.", "Une eau propre à volonté, vérifiée matin et soir, y compris par temps froid.", "Tout changement d'aliment ou de pré se fait progressivement, selon la consigne du propriétaire.", "Les friandises : quelques morceaux, selon l'accord du propriétaire."],
    "poule": ["Un aliment complet pour poules pondeuses, adapté à leur âge, en quantité régulière.", "Une eau propre, renouvelée chaque jour, à l'abri du gel.", "Les restes de cuisine et les nouveautés : selon la consigne du propriétaire.", "Les œufs : ramassés chaque jour, mains propres."],
    "oiseau": ["Une alimentation variée définie par le propriétaire : mélange adapté, fruits et légumes frais.", "Une eau propre, renouvelée chaque jour.", "Les aliments dangereux : l'avocat, le chocolat, le sel et l'alcool.", "Les friandises : selon la consigne du propriétaire."],
}
LEGAL = {
    "equide": "Les obligations : identification par puce électronique et document d'identification, enregistrés à l'IFCE (fichier SIRE).",
    "poule": "Les obligations : la détention de volailles se déclare auprès du ministère de l'Agriculture, et des mesures de biosécurité s'appliquent selon le niveau de risque d'influenza aviaire.",
    "oiseau": "Les obligations : une autorisation de détention préalable pour le gris du Gabon (annexe I CITES, annexe A de l'Union européenne depuis le 4 février 2017) et un certificat intracommunautaire pour toute vente.",
}
SOINS_BASE = {
    "equide": "Le dossier de santé : carnet, dates des derniers soins et coordonnées du vétérinaire.",
    "poule": "Santé du lot : selon le conseil du vétérinaire (parasites, vaccins, vermifuges).",
    "oiseau": "Bilan de santé : chez un vétérinaire aviaire, avec le suivi du poids.",
}
VAC = {
    "equide": "À domicile, avec un gardien qui reprend ses repas, ses soins du jour et ses habitudes. Sur Guardiens, votre annonce part aux gardiens à proximité. Guardiens est gratuit.",
    "poule": "À domicile, avec un gardien qui ouvre et ferme le poulailler, change l'eau et ramasse les œufs. Sur Guardiens, votre annonce part aux gardiens à proximité. Guardiens est gratuit.",
    "oiseau": "À domicile, avec un gardien qui reprend ses repas, ses sorties et ses habitudes. Sur Guardiens, votre annonce part aux gardiens à proximité. Guardiens est gratuit.",
}
ANIMAL = {"equide": "animal", "poule": "lot", "oiseau": "oiseau"}

def mk(slug, key, species, kind, nom, court, art, origine, gabarit, robe, intro, carac, longev, sante_txt, sante_pts, garde, faq, rep, rep_att, consignes, alertes, adopter, vivre, soigner, occup, quotidien, observer, besoins, entretien, src, h2, sante_h="santé"):
    return dict(slug=slug, key=key, species=species, kind=kind, nom=nom, court=court, art=art, origine=origine, gabarit=gabarit, robe=robe, intro=intro, carac=carac, longev=longev,
                sante_txt=sante_txt, sante_pts=sante_pts, garde=garde, faq=faq, rep=rep, rep_att=rep_att, consignes=consignes, alertes=alertes, adopter=adopter, vivre=vivre, soigner=soigner,
                occup=occup, quotidien=quotidien, observer=observer, besoins=besoins, entretien=entretien, src=src, h2=h2, sante_h=sante_h)

NOLONG = ("Chiffre de race absent des sources consultées",
          "Le vétérinaire suit l'âge de l'animal et ses besoins : les sources consultées s'arrêtent aux repères communs à tous les équidés.")

SPECS = [
mk("merens", "mérens", "horse", "equide", "Mérens", "Mérens", "le", "Vallées de la Haute Ariège (IFCE, Pyrénées)",
   "Entre 1,45 m et 1,55 m ; taille recherchée de 1,49 m pour les étalons et les hongres, 1,45 m pour les juments (IFCE)",
   "Exclusivement noire, crins rêches et abondants (IFCE)",
   "Le Mérens est un cheval de montagne des Pyrénées ariégeoises, noir, compact, à la tête expressive et aux crins abondants. L'IFCE le décrit alliant élégance et rusticité.",
   ["**Au pré** : cheval de montagne, il garde le goût de la vie en troupeau et des grands espaces.", "**Au travail** : la transhumance continue de forger son caractère et ses aptitudes (IFCE).", "**Avec les autres équidés** : les compagnons de pré se présentent un par un, selon les consignes du propriétaire.", "**Avec un inconnu** : chaque cheval a son rythme, le gardien se présente calmement."],
   NOLONG,
   "Pour cette race, les sources consultées donnent les repères de santé communs à tous les équidés :",
   ["**La colique.** Douleur abdominale qui demande toujours un vétérinaire : agitation, envie de se coucher, roulades répétées, sueurs inexpliquées (British Horse Society).", "**Les pieds.** Un contrôle des sabots chaque jour et des passages réguliers du maréchal.", "**Le poids.** Une ration mesurée et un cheval en état corporel équilibré ménagent les articulations."],
   ["**Le pré et les clôtures.** Tour des clôtures et des portillons, point d'eau, abri : c'est le premier geste du matin.", "**Les repas.** Fourrage, ration et horaires selon le protocole du propriétaire.", "**Les soins.** Pieds, plaies, traitement éventuel, notés dans le carnet de bord.", "**Les compagnons de pré.** Ceux qui vivent ensemble, ceux qui restent séparés.", "**Les contacts.** Vétérinaire équin, maréchal, un proche relais et l'adresse du pré."],
   [("Quelle est la taille du Mérens ?", "Le standard décrit entre 1,45 m et 1,55 m, avec une taille recherchée de 1,49 m pour les étalons et les hongres et de 1,45 m pour les juments (IFCE)."),
    ("Quelle est sa robe ?", "Exclusivement noire (IFCE). Les crins sont abondants et rêches."),
    ("Que surveiller pendant une garde ?", "L'appétit, l'eau bue, le crottin, la façon de marcher et le comportement. Une agitation, des roulades ou des sueurs inexpliquées demandent un appel immédiat au vétérinaire.")],
   "Cheval de montagne noir de 1,45 m à 1,55 m (IFCE)", "les clôtures, l'eau, les pieds et la ration",
   [("Pré", "clôtures, portillons, abri, point d'eau :"), ("Compagnons", "avec qui il vit, avec qui il reste séparé :"), ("Soins", "pieds, vermifuge, traitement :"), ("Sorties", "balade ou travail prévus :")],
   ["agitation, envie de se coucher ou roulades répétées ;", "boiterie soudaine, chaleur aux sabots ;", "plaie profonde, saignement ou refus de manger."],
   ["Le temps : un équidé demande des soins tous les jours de l'année, des jours de pluie compris.", "L'espace : un pré, un abri, des clôtures solides et de quoi vivre en troupeau.", "Poulain : demandez le document d'identification et rencontrez la mère.", "Mérens adulte : des éleveurs et des associations de la race proposent aussi des chevaux formés."],
   ["Le pré : des clôtures contrôlées, un abri, un point d'eau propre.", "Le troupeau : un équidé vit mieux avec des compagnons.", "Les pieds : un contrôle quotidien et le maréchal à intervalles réguliers."],
   ["Un vétérinaire équin et un maréchal habituels, à joindre rapidement.", "Les vaccins et vermifuges : selon le protocole du vétérinaire.", "Le poids et l'état corporel : un contrôle régulier."],
   ["Marcher : balades en main ou en selle, sur terrains variés.", "Transhumer : la marche en groupe fait partie de l'histoire de la race (IFCE).", "Brouter : un pré varié occupe une grande partie de sa journée."],
   ["Les clôtures : un tour chaque matin et chaque soir.", "Les repas : le fourrage et les quantités prévus par le propriétaire.", "Le comportement : un équidé qui s'isole ou s'agite mérite l'attention."],
   "appétit, eau bue, crottin, façon de marcher, pieds, posture, compagnie des autres équidés.",
   "un pré, de l'eau, de la compagnie et du temps chaque jour", "crins abondants, pieds contrôlés",
   [("IFCE, le cheval de Mérens (Énergie Cheval)", "https://www.energie-cheval.fr/en/menu-secondaire/la-filiere/chevaux-de-territoire/cheval-de-territoire-merens/"), ("IFCE, découverte du Mérens", "https://www.energie-cheval.fr/wp-content/uploads/2021/03/Découverte-Merens-Energie-Cheval.pdf"), IFCE, REDWINGS, BHS],
   "Mérens : quel caractère ?"),

mk("ane-du-cotentin", "âne du cotentin", "horse", "equide", "Âne du Cotentin", "âne du Cotentin", "l'", "Manche (Cotentin), présent depuis le XVIe siècle (IFCE)",
   "Mâles de 1,20 m à 1,35 m, femelles de 1,15 m à 1,30 m (IFCE)",
   "Généralement gris colombe, avec une croix de saint André (IFCE)",
   "L'âne du Cotentin est un petit âne normand de 1,15 m à 1,35 m, généralement gris colombe, marqué d'une croix de saint André. Autrefois bête de bât pour le lait, il se retrouve aujourd'hui en randonnée, en attelage, en compagnie et en médiation animale.",
   ["**En compagnie** : l'IFCE cite l'animal de compagnie et la médiation animale parmi ses usages.", "**Avec les autres équidés** : un âne vit mieux en groupe, le propriétaire indique ses compagnons.", "**À la randonnée** : il porte et attelle selon les usages décrits par l'IFCE.", "**Avec un inconnu** : il se laisse approcher à son rythme, un geste calme et une main tendue suffisent."],
   NOLONG,
   "Pour cette race, les sources consultées donnent les repères de santé communs à tous les ânes :",
   ["**Les pieds.** Le pied de l'âne diffère de celui du cheval : plus droit, plus boxy (The Donkey Sanctuary). Un parage régulier, souvent toutes les 6 à 10 semaines, selon l'usure (Université de Floride).", "**La fourbure.** Maladie douloureuse du pied : l'âne se couche davantage, fait des foulées plus courtes, déplace son poids, chaleur dans les sabots. Un animal boiteux demande le vétérinaire le jour même (The Donkey Sanctuary).", "**Le poids.** Un âne au pré riche en sucres risque obésité, fourbure, coliques et hyperlipémie (Université de Floride) : la ration se mesure."],
   ["**Le pré.** Herbe en quantité mesurée, abri, clôtures contrôlées.", "**Les repas.** Fourrage et ration selon le protocole du propriétaire, avec un pré peu riche.", "**Les pieds.** Contrôle quotidien, date du dernier parage.", "**Les compagnons.** Ceux qui vivent ensemble, à garder ensemble.", "**Les contacts.** Vétérinaire équin, maréchal, un proche relais."],
   [("Quelle est la taille de l'âne du Cotentin ?", "Entre 1,20 m et 1,35 m pour les mâles et entre 1,15 m et 1,30 m pour les femelles (IFCE)."),
    ("Quelle est la robe de l'âne du Cotentin ?", "Généralement gris colombe, avec une croix de saint André sur les épaules (IFCE)."),
    ("Que surveiller chez un âne pendant une garde ?", "Les pieds et la façon de marcher : un âne qui se couche davantage, raccourcit ses foulées ou déplace son poids peut souffrir d'une fourbure (The Donkey Sanctuary). Le vétérinaire se contacte le jour même.")],
   "Petit âne normand de 1,15 m à 1,35 m, généralement gris colombe (IFCE)", "les pieds, le poids, le pré et les compagnons",
   [("Pré", "herbe, clôtures, abri, point d'eau :"), ("Compagnons", "avec qui il vit, à garder ensemble :"), ("Pieds", "dernier parage, consignes :"), ("Ration", "quantités, friandises autorisées :")],
   ["se couche davantage, raccourcit ses foulées ou déplace son poids ;", "agitation, roulades ou sueurs inexpliquées ;", "refus de manger sur plusieurs repas."],
   ["Le temps : un âne demande des soins tous les jours de l'année, parage régulier compris.", "L'espace : un pré, un abri, des clôtures solides et un ou plusieurs compagnons.", "Ânon : demandez le document d'identification et rencontrez la mère.", "Âne adulte : l'Association de l'âne du Cotentin et des refuges peuvent proposer des ânes adultes."],
   ["Le pré : peu riche en sucres, avec un abri et un point d'eau.", "Le groupe : un âne vit mieux avec des compagnons.", "Les pieds : un contrôle quotidien et un parage régulier."],
   ["Un vétérinaire équin et un maréchal habituels.", "Les vaccins et vermifuges : selon le protocole du vétérinaire.", "Le poids : un contrôle régulier, car l'obésité menace la santé de l'âne."],
   ["Randonner : porter ou marcher en main.", "S'atteler : selon l'éducation reçue.", "Se frotter et se rouler : un espace de sable ou de terre sèche."],
   ["Les pieds : un coup d'œil à chaque soin, notez les changements.", "Le pré : quantité d'herbe prévue par le propriétaire.", "Le groupe : les compagnons restent ensemble."],
   "appétit, eau bue, crottin, façon de marcher, pieds (chaleur), posture, compagnie des autres ânes.",
   "un pré modéré, de la compagnie, un abri et des soins des pieds", "pieds parés régulièrement",
   [("IFCE, âne du Cotentin (Énergie Cheval)", "https://www.energie-cheval.fr/en/menu-secondaire/la-filiere/anes-mulets/ane-du-cotentin/"), ("Légifrance, arrêté du 23 avril 2003 portant agrément de l'Association de l'âne du Cotentin", "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000603126"), DON_HOOF, DON_LAM, UFL, IFCE],
   "Âne du Cotentin : quel caractère ?"),

mk("appaloosa", "appaloosa", "horse", "equide", "Appaloosa", "appaloosa", "l'", "Amérique du Nord, sélectionné par les Nez-Percés (Appaloosa Horse Club)",
   "Environ 1,48 m à 1,65 m (cheval de selle médioligne)",
   "Souvent tachetée : peau mouchetée, sabots striés, sclère blanche visible autour de l'œil (Appaloosa Horse Club)",
   "L'Appaloosa est un cheval de selle d'origine nord-américaine, souvent tacheté, à la peau mouchetée, aux sabots striés et à la sclère visible autour de l'œil. En France, l'Appaloosa Horse Club France le représente depuis 1985.",
   ["**En selle** : cheval de loisirs, d'équitation western et de randonnée.", "**Avec les autres équidés** : les compagnons de pré se présentent un par un, selon les consignes du propriétaire.", "**Avec un inconnu** : chaque cheval a son rythme, le gardien se présente calmement.", "**Au pré** : de l'espace, des compagnons et du mouvement."],
   NOLONG,
   "Pour cette race, les sources consultées donnent les repères de santé communs à tous les équidés, plus un point propre à la robe :",
   ["**La colique.** Douleur abdominale qui demande toujours un vétérinaire : agitation, envie de se coucher, roulades répétées, sueurs inexpliquées (British Horse Society).", "**La vue.** Le gène du complexe léopard, à l'origine des robes tachetées, est associé à une cécité nocturne congénitale stationnaire (equi-scope.ch) : le propriétaire précise comment son cheval se repère le soir.", "**Les pieds et le poids.** Un contrôle quotidien des sabots, une ration mesurée."],
   ["**Le pré et les clôtures.** Tour des clôtures et des portillons, point d'eau, abri.", "**La nuit et le soir.** Éclairage et parcours connus : le propriétaire précise comment son cheval se repère à la tombée du jour.", "**Les repas.** Fourrage, ration et horaires selon le protocole du propriétaire.", "**Les soins.** Pieds, plaies, traitement éventuel, notés dans le carnet de bord.", "**Les contacts.** Vétérinaire équin, maréchal, un proche relais."],
   [("Quelles particularités physiques a l'Appaloosa ?", "Une robe souvent tachetée, une peau mouchetée, des sabots striés et une sclère blanche visible autour de l'œil (Appaloosa Horse Club)."),
    ("Quelle est la taille de l'Appaloosa ?", "Environ 1,48 m à 1,65 m, selon les sources consultées."),
    ("Que surveiller pendant une garde ?", "L'appétit, l'eau bue, le crottin et la façon de marcher. Une agitation, des roulades ou des sueurs inexpliquées demandent un appel immédiat au vétérinaire.")],
   "Cheval de selle souvent tacheté, d'environ 1,48 m à 1,65 m", "les clôtures, la vue le soir, les pieds et la ration",
   [("Pré", "clôtures, portillons, abri, point d'eau :"), ("Vue le soir", "parcours connus, éclairage :"), ("Soins", "pieds, vermifuge, traitement :"), ("Sorties", "balade ou travail prévus :")],
   ["agitation, envie de se coucher ou roulades répétées ;", "boiterie soudaine, chaleur aux sabots ;", "plaie profonde, saignement ou refus de manger."],
   ["Le temps : un équidé demande des soins tous les jours de l'année.", "L'espace : un pré, un abri, des clôtures solides et de quoi vivre en troupeau.", "Poulain : demandez le document d'identification et rencontrez la mère.", "Appaloosa adulte : l'Appaloosa Horse Club France et des centres équestres peuvent proposer des chevaux formés."],
   ["Le pré : des clôtures contrôlées, un abri, un point d'eau propre.", "Les compagnons : un cheval vit mieux en troupeau.", "Les pieds : un contrôle quotidien et le maréchal à intervalles réguliers."],
   ["Un vétérinaire équin et un maréchal habituels.", "Les yeux : un coup d'œil régulier, surtout chez les robes très tachetées.", "Les vaccins et vermifuges : selon le protocole du vétérinaire."],
   ["Monter : loisir, western, randonnée.", "Marcher en main sur des terrains variés.", "Brouter dans un pré varié."],
   ["Les clôtures : un tour chaque matin et chaque soir.", "Les repas : le fourrage et les quantités prévus par le propriétaire.", "Le soir : des trajets connus à la tombée de la nuit."],
   "appétit, eau bue, crottin, façon de marcher, yeux, pieds, compagnie des autres équidés.",
   "un pré, de l'eau, de la compagnie et du temps chaque jour", "pieds contrôlés, poil de saison",
   [("Appaloosa Horse Club France (HelloAsso)", "https://www.helloasso.com/associations/appaloosa-horse-club-france"), ("Wikipédia, Appaloosa (caractéristiques et standard ApHC)", "https://en.wikipedia.org/wiki/Appaloosa"), ("Équi-scope, cécité nocturne stationnaire et complexe léopard", "https://www.equi-scope.ch/fr/Connaissances/Genetique-Genomique/Maladies-hereditaires/monogeniques/Locus-pigmentation/Congenital-Stationary-Night-Blindness-CSNB-Leopard-complex-coat-color.html"), IFCE, REDWINGS, BHS],
   "Appaloosa : quel caractère ?"),

mk("poules-marans", "poules marans", "farm_animal", "poule", "Poule Marans", "marans", "la", "Marans, Charente-Maritime (Marans-Club de France)",
   "Poule de 2,5 à 3 kg, coq de 3,5 à 4 kg (standard du Marans-Club de France)",
   "Plumage noir à camail cuivré le plus souvent ; pattes légèrement emplumées en France (standard)",
   "La Marans est une poule française à deux fins, ponte et chair, connue pour son œuf extra-roux tirant sur le chocolat. Le Marans-Club de France, créé en 1929, conserve son standard.",
   ["**En basse-cour** : une poule robuste, qui apprécie un espace varié.", "**En groupe** : les poules vivent en troupe, le propriétaire décrit la hiérarchie.", "**Avec un inconnu** : le gardien se déplace calmement, à gestes lents.", "**À l'enclos** : elle gratte, picore et explore."],
   ("Chiffre de race absent des sources consultées", "Un vétérinaire connaissant les volailles suit l'âge du lot : les sources consultées s'arrêtent aux repères communs aux poules de compagnie."),
   "Pour cette race, les sources consultées donnent les repères de santé communs aux poules de compagnie :",
   ["**Les parasites.** Le pou rouge, un acarien du poulailler, vit dans les recoins et visite les poules la nuit seulement : un contrôle du bois du perchoir (Royal Veterinary College).", "**L'influenza aviaire.** Les consignes du ministère de l'Agriculture évoluent avec le niveau de risque : le gardien suit celles du moment.", "**Les prédateurs.** Un poulailler fermé le soir et un grillage soudé (RSPCA)."],
   ["**Le poulailler.** Ouverture le matin, fermeture le soir, nettoyage, perchoirs.", "**Les repas.** Aliment, eau, horaires, selon le propriétaire.", "**Les œufs.** Ramassage quotidien, couleur à noter.", "**Les prédateurs.** Fermeture du poulailler au coucher, grillage et enclos contrôlés.", "**Les contacts.** Vétérinaire, voisin relais, consignes du moment sur l'influenza aviaire."],
   [("Que pèsent les Marans ?", "La poule pèse de 2,5 à 3 kg et le coq de 3,5 à 4 kg selon le standard du Marans-Club de France."),
    ("Pourquoi l'œuf de Marans est-il foncé ?", "Une couleur extra-rousse tirant sur le chocolat est la signature de la race. Le standard fixe une échelle de 1 à 9 : l'œuf atteint au minimum le niveau 4 (Marans-Club de France)."),
    ("Combien pond une poule Marans ?", "Entre 200 et 250 œufs par an selon la fiche des Poules de races de France.")],
   "Poule à deux fins de 2,5 à 3 kg, à l'œuf extra-roux (Marans-Club de France)", "le poulailler, les prédateurs, les parasites et les consignes du moment",
   [("Poulailler", "ouverture, fermeture, nettoyage :"), ("Enclos", "clôtures, zones, filet :"), ("Œufs", "ramassage, usage :"), ("Consignes", "mises à l'abri, bottes dédiées :")],
   ["respiration bruyante ou bec ouvert ;", "poule isolée, plumes gonflées, refus de manger ;", "plusieurs oiseaux malades ou morts en peu de temps."],
   ["Le temps : ouverture le matin, fermeture le soir, chaque jour.", "L'espace : un poulailler fermé, un enclos solide et de quoi gratter.", "Les poules : au minimum trois, qui s'entendent (RSPCA).", "Les obligations : la détention de volailles se déclare au ministère de l'Agriculture."],
   ["Un poulailler fermé la nuit et un grillage soudé.", "Un enclos varié pour gratter.", "Une hygiène régulière du poulailler."],
   ["Un vétérinaire connaissant les volailles.", "Les parasites : un contrôle régulier des perchoirs.", "Les consignes du ministère de l'Agriculture sur l'influenza aviaire."],
   ["Gratter et picorer.", "Se poudrer dans la terre sèche.", "Percher le soir."],
   ["Le poulailler : ouverture, fermeture, eau, aliment.", "Les œufs : ramassés chaque jour.", "L'enclos : clôtures contrôlées."],
   "appétit, eau bue, fientes, plumage, respiration, comportement du lot.",
   "un poulailler fermé, un enclos, de la compagnie", "poulailler propre, perchoirs contrôlés",
   [("Marans-Club de France, standard officiel", "https://web.archive.org/web/20160304052210/http://marans.eu/standard.htm"), ("Poules de races de France, fiche Marans", "https://www.poules-racesdefrance.fr/wp-content/uploads/2017/03/38_MARANS.pdf"), RSPCA_CH, RVC_CH, MIN_DECL, MIN_BIO],
   "Poule Marans : quel caractère ?"),

mk("poule-pondeuse", "poule pondeuse", "farm_animal", "poule", "Poule pondeuse", "poule pondeuse", "la", "Usage de ponte : plusieurs lignées et races",
   "Selon la lignée",
   "Selon la lignée",
   "La poule pondeuse désigne un usage, la ponte d'œufs, qui regroupe plusieurs lignées et races. Une poule de compagnie vit en groupe et demande des soins quotidiens.",
   ["**En groupe** : les poules vivent en troupe, au minimum trois (RSPCA).", "**En basse-cour** : elles grattent, picorent et explorent.", "**Avec un inconnu** : le gardien se déplace calmement, à gestes lents.", "**Au quotidien** : les mêmes horaires rassurent le lot."],
   ("Chiffre de race absent des sources consultées", "Un vétérinaire connaissant les volailles suit l'âge du lot : les sources consultées s'arrêtent aux repères communs aux poules de compagnie."),
   "Les sources consultées donnent les repères de santé suivants :",
   ["**Les parasites.** Le pou rouge, un acarien du poulailler, vit dans les recoins et visite les poules la nuit seulement : un contrôle du bois du perchoir (Royal Veterinary College).", "**L'influenza aviaire.** Les consignes du ministère de l'Agriculture évoluent avec le niveau de risque : le gardien suit celles du moment.", "**Les prédateurs.** Un poulailler fermé le soir et un grillage soudé (RSPCA)."],
   ["**Le poulailler.** Ouverture le matin, fermeture le soir, nettoyage, perchoirs.", "**Les repas.** Aliment, eau, horaires, selon le propriétaire.", "**Les œufs.** Ramassage quotidien.", "**Les prédateurs.** Fermeture au coucher, grillage et enclos contrôlés.", "**Les contacts.** Vétérinaire, voisin relais, consignes du moment sur l'influenza aviaire."],
   [("Une poule pondeuse est-elle une race ?", "C'est un usage : la ponte. Il regroupe plusieurs lignées et races."),
    ("Combien de poules faut-il ?", "Au minimum trois qui s'entendent bien (RSPCA)."),
    ("Faut-il déclarer ses poules ?", "La détention de volailles se déclare auprès du ministère de l'Agriculture : la démarche est décrite sur mesdemarches.agriculture.gouv.fr.")],
   "Poule gardée pour ses œufs, en groupe d'au moins trois", "le poulailler, les prédateurs, les parasites et les consignes du moment",
   [("Poulailler", "ouverture, fermeture, nettoyage :"), ("Enclos", "clôtures, zones, filet :"), ("Œufs", "ramassage, usage :"), ("Consignes", "mises à l'abri, bottes dédiées :")],
   ["respiration bruyante ou bec ouvert ;", "poule isolée, plumes gonflées, refus de manger ;", "plusieurs oiseaux malades ou morts en peu de temps."],
   ["Le temps : ouverture le matin, fermeture le soir, chaque jour.", "L'espace : un poulailler fermé, un enclos solide et de quoi gratter.", "Les poules : au minimum trois, qui s'entendent (RSPCA).", "Les obligations : la détention de volailles se déclare au ministère de l'Agriculture."],
   ["Un poulailler fermé la nuit et un grillage soudé en soudure continue.", "Un enclos varié pour gratter.", "Une hygiène régulière du poulailler."],
   ["Un vétérinaire connaissant les volailles.", "Les parasites : un contrôle régulier des perchoirs.", "Les consignes du ministère de l'Agriculture sur l'influenza aviaire."],
   ["Gratter et picorer.", "Se poudrer dans la terre sèche.", "Percher le soir."],
   ["Le poulailler : ouverture, fermeture, eau, aliment.", "Les œufs : ramassés chaque jour.", "L'enclos : clôtures contrôlées."],
   "appétit, eau bue, fientes, plumage, respiration, comportement du lot.",
   "un poulailler fermé, un enclos, de la compagnie", "poulailler propre, perchoirs contrôlés",
   [RSPCA_CH, RVC_CH, MIN_DECL, MIN_BIO],
   "Poule pondeuse : quel caractère ?"),

mk("gris-du-gabon", "gris du gabon", "bird", "oiseau", "Gris du Gabon", "gris du Gabon", "le", "Afrique équatoriale (Psittacus erithacus)",
   "Perroquet gris d'environ 30 à 40 cm de long pour 400 à 550 g selon les sources",
   "Plumage gris, queue rouge",
   "Le gris du Gabon est un perroquet gris à queue rouge, réputé pour son intelligence et sa capacité à imiter. Inscrit à l'annexe I de la CITES depuis 2017, il demande une autorisation de détention en France.",
   ["**En compagnie** : il apprécie la présence des siens, le propriétaire décrit son rythme.", "**Avec un inconnu** : il observe, le gardien se présente calmement.", "**À la voix** : il imite sons et mots, le propriétaire décrit son répertoire.", "**Aux jeux** : il aime fouiller, mâcher et explorer."],
   ("Oiseau de longue vie selon les sources", "Les sources scientifiques consultées décrivent un oiseau de longue vie (Greenwell et Montrose, 2017) ; le chiffre exact varie selon les sources, un vétérinaire aviaire le précise."),
   "Les sources consultées donnent ces repères pour le gris du Gabon :",
   ["**Les plumes.** Le gris du Gabon est sujet à l'arrachage de plumes, un comportement aux causes médicales, environnementales ou comportementales (Greenwell et Montrose, 2017).", "**L'enrichissement.** Prolonger le temps de fouille améliore le plumage des oiseaux concernés (Lumeij et Hommers, 2008).", "**Le vétérinaire.** Un vétérinaire aviaire suit la santé de l'oiseau."],
   ["**Les documents.** Autorisation de détention, certificat et bague accessibles pendant la garde.", "**Les repas.** Alimentation variée selon le propriétaire.", "**Les jeux.** Jouets, rotation, temps de fouille.", "**Le calme.** Température, lumière, bruit, couverture du soir.", "**Les contacts.** Vétérinaire aviaire, un proche relais."],
   [("Faut-il une autorisation pour détenir un gris du Gabon ?", "Oui : depuis le 4 février 2017, l'espèce figure à l'annexe I de la CITES et à l'annexe A du règlement européen, et sa détention demande une autorisation préalable (DEAL Guyane)."),
    ("La vente d'un gris du Gabon est-elle encadrée ?", "Oui : un certificat intracommunautaire accompagne toute vente (préfecture d'Occitanie)."),
    ("Que surveiller pendant une garde ?", "L'appétit, les fientes, le plumage et le comportement. Un oiseau gonflé au fond de la cage, une respiration difficile ou un arrachage soudain de plumes demandent un vétérinaire aviaire.")],
   "Perroquet gris à queue rouge, annexe I CITES", "les documents, les plumes, l'enrichissement et le calme",
   [("Documents", "autorisation, certificat, bague :"), ("Jeux", "jouets, fouille, rotation :"), ("Plumes", "état actuel, signes à surveiller :"), ("Calme", "lumière, température, couverture du soir :")],
   ["oiseau gonflé au fond de la cage ou immobile ;", "respiration difficile ou bec ouvert ;", "arrachage soudain de plumes ou plaie."],
   ["Le temps : un perroquet de longue vie demande de la présence chaque jour.", "L'espace : une grande volière et des sorties surveillées.", "Les obligations : autorisation de détention préalable et certificat pour toute vente (DEAL Guyane, préfecture d'Occitanie).", "Oiseau adulte : des refuges spécialisés peuvent proposer des oiseaux à adopter."],
   ["La compagnie : de la présence et des échanges chaque jour.", "L'enrichissement : jouets, fouille, rotation.", "Le calme : un coin tranquille, une lumière régulière."],
   ["Un vétérinaire aviaire habituel.", "Les plumes : un coup d'œil chaque jour.", "Le poids : un suivi régulier."],
   ["Fouiller : jouets cachés, nourriture à chercher.", "Mâcher : bois, carton.", "Imiter : sons et mots, en échange avec ses humains."],
   ["La fouille : le temps prévu par le propriétaire.", "Les documents : à portée de main.", "Le calme : le gardien se déplace doucement."],
   "appétit, fientes, plumage, respiration, comportement, voix.",
   "de la compagnie, de la fouille et un coin calme", "volière propre, plumage contrôlé",
   [GREEN, FDB, CITES_DEAL, CITES_OCC],
   "Gris du Gabon : quel caractère ?"),
]

def art_de(s):
    a = s["art"]
    return {"le": "du ", "l'": "de l'", "la": "de la "}[a]

def art_le(s):
    a = s["art"]
    return a if a == "l'" else a + " "

def fiche_md(s):
    short, para = s["longev"]
    k = s["kind"]
    rows = [("Origine", s["origine"]), ("Gabarit", s["gabarit"]), ("Robe ou plumage", s["robe"]), ("Caractère", "propre à chaque animal, voir ci-dessous"),
            ("Espérance de vie", short), ("Niveau de garde", "Soutenu : habitudes et soins à transmettre")]
    table = "| Point | En bref |\n|---|---|\n" + "\n".join(f"| {a} | {b} |" for a, b in rows)
    carac = "\n".join(f"- {c}" for c in s["carac"])
    sante = "\n".join(f"- {c}" for c in s["sante_pts"])
    garde = "\n".join(f"{i+1}. {g}" for i, g in enumerate(s["garde"]))
    faq = list(s["faq"]) + [(f"Comment faire garder {art_le(s)}{s['court']} pendant les vacances ?", VAC[k])]
    faq_t = "\n\n".join(f"**{q}**\n\n{a}" for q, a in faq)
    src = "\n".join(f"- [{l}]({u})" for l, u in s["src"])
    return f"""**{s['intro']}**

{table}

## {s['h2']}

{s['intro']}

{carac}

Chaque animal reste un individu : décrivez au gardien des faits, comme sa façon de réagir aux visites, ses habitudes du soir et les absences qu'il a déjà vécues.

## Espérance de vie et santé {art_de(s)}{s['court']}

{para}

{s['sante_txt']}

{sante}

## Faire garder {art_le(s)}{s['court']} à domicile

Chez lui, {art_le(s)}{s['court']} garde ses repères, ses repas et ses habitudes. Pour la garde :

{garde}

Sur Guardiens, vous publiez votre annonce et les gardiens à proximité la reçoivent et vous proposent leur aide. Vous échangez avec eux, puis vous choisissez. Une rencontre avant la garde reste possible, si vous le souhaitez tous les deux. Guardiens est gratuit.

## Questions fréquentes {art_de(s) if False else 'sur ' + art_le(s)}{s['court']}

:::faq
{faq_t}
:::

## Sources

{src}
"""

def guide_entry(s):
    k = s["kind"]
    reperes = [f"{s['gabarit']}.", f"{s['robe']}.", f"Points d'attention pendant une garde : {s['observer'].split(',')[0]} et les signes d'alerte de la page 3."]
    bref = [("Origine", s["origine"]), ("Gabarit", s["gabarit"]), ("Robe ou plumage", s["robe"]), ("Espérance de vie", s["longev"][0]), ("Besoins", s["besoins"]), ("Entretien", s["entretien"])]
    labels = list(dict.fromkeys([l for l, u in s["src"]]))
    LE = art_le(s)
    b = {"nom": s["nom"], "nom_court": s["court"], "fiche": f"{s['species']}-{s['slug']}", "reperes": reperes, "points": s["consignes"], "alertes": s["alertes"],
         "habitudes": HAB[k], "carnet": CARNET[k]}
    g = {
        "titre": (LE[0].upper() + LE[1:]) + s["court"],
        "sous_titre": "Guide pratique : accueillir, vivre avec lui, nourrir, soigner et faire garder",
        "bref": bref,
        "sections": [
            (f"Accueillir {LE}{s['court']}", s["adopter"] + [LEGAL[k]]),
            ("Vivre avec lui", s["vivre"]),
            ("Nourrir", NOURRIR[k]),
            ("Soigner", s["soigner"] + [SOINS_BASE[k]]),
            ("Ses occupations préférées", s["occup"]),
            ("Appeler le vétérinaire tout de suite si", s["alertes"]),
            ("Pendant vos absences", D.absences(f"{LE[0].upper() + LE[1:]}{s['court']}")),
        ],
        "sources": labels,
        "gardien": {
            "intro": "Pour la personne qui s'en occupe pendant la garde : ses repères et un carnet de bord à remplir.",
            "sections": [D.premiers_jours("La rencontre : présentez-vous calmement et laissez l'animal venir à vous."),
                         (f"Au quotidien avec {LE}{s['court']}", s["quotidien"]),
                         ("À observer chaque jour", [s["observer"]]),
                         ("Appeler le vétérinaire tout de suite si", [" ".join(s["alertes"]).replace(" ;", ",").rstrip(".") + ". Prévenez ensuite le propriétaire."])],
        },
    }
    return s["slug"], b, g

def seo(s):
    nom = s["nom"]
    t = f"{nom} : caractère et garde"
    if len(t) > 48: t = f"{nom} : fiche et garde"
    h1 = f"{nom} : caractère, santé et garde"
    d = f"{nom} : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit."
    if len(d) > 155: d = f"{nom} : repères, santé, caractère et conseils pour le faire garder chez vous."
    return t, h1, d

BAN = re.compile(r"(\u2014|\u2013|\bsans\b|\bjamais\b|\bne\b|\bn'|\bpas\b|\bplutôt\b|\baucun|\bnon\b|\bni\b|\bnul)", re.I)
def lint(txt, label):
    bad = [m.group(0) for m in BAN.finditer(txt)]
    if bad: print("LINT", label, sorted(set(bad)))
    return bad

def build_all():
    from guide import build_guide
    sql, ts_seo, ts_guides = [], [], []
    for s in SPECS:
        slug, b, g = guide_entry(s)
        D.BREEDS[slug], D.GUIDES[slug] = b, g
        build_guide(slug)
        md = fiche_md(s)
        sql.append(f"update breed_profiles set rich_content = $q${md}$q$, generated_at = now() where species = '{s['species']}' and breed = '{s['key']}';")
        t, h, d = seo(s)
        ts_seo.append(f'  "{s["species"]}|{s["key"]}": {{\n    title: {json.dumps(t, ensure_ascii=False)},\n    h1: {json.dumps(h, ensure_ascii=False)},\n    description:\n      {json.dumps(d, ensure_ascii=False)},\n  }},')
        label = s["court"][0].upper() + s["court"][1:]
        ts_guides.append(f'  "{s["species"]}|{s["key"]}": {{ file: "guide-{slug}-guardiens.pdf", label: "{art_de(s)}{s["court"]}" }},')
    open("lot.sql", "w").write("\n".join(sql))
    open("lot_seo.ts", "w").write("\n".join(ts_seo))
    open("lot_guides.ts", "w").write("\n".join(ts_guides))

if __name__ == "__main__":
    for s in SPECS:
        md = fiche_md(s)
        lint(md, s["slug"] + " fiche")
        sl, b, g = guide_entry(s)
        lint(json.dumps([b, g], ensure_ascii=False), s["slug"] + " guide")
        t, h, d = seo(s)
        print(s["slug"], len(t), len(d), len(md))
    if len(sys.argv) > 1 and sys.argv[1] == "build":
        build_all()
