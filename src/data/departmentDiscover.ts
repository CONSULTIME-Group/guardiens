/**
 * Lot DEP8 : ce que l'on trouve autour de la maison pendant une garde.
 * Rédigé département par département, chaque lieu, produit et règle lu sur une source citée.
 * Relevé du 30/12/2026.
 */
export interface DiscoverItem { name: string; text: string }
export interface DepartmentDiscover {
  /** Deux ou trois phrases : les pays du département et leurs habitants. */
  portrait: string;
  dogs: { walks: DiscoverItem[]; rules: string[]; guides: { city: string; slug: string }[] };
  see: DiscoverItem[];
  taste: DiscoverItem[];
  seasons: DiscoverItem[];
  /** Exemple de passage à reprendre dans une annonce. */
  example: string;
  sources: { label: string; url: string }[];
}

const INAO = { label: "INAO, produits par commune", url: "https://www.data.gouv.fr/organizations/institut-national-de-lorigine-et-de-la-qualite/datasets" };
const INSEE = (code: string) => ({ label: "Insee, logements 2023 et équipements 2025", url: `https://www.insee.fr/fr/statistiques/2011101?geo=DEP-${code}` });
const FROMAGES = { label: "INAO, fromages de Savoie", url: "https://www.inao.gouv.fr/node/39490/printable/pdf" };
const SMB = { label: "Savoie Mont Blanc", url: "https://www.savoie-mont-blanc.com/visite-culture/sites-incontournables/" };

export const DEPARTMENT_DISCOVER: Record<string, DepartmentDiscover> = {
  dordogne: {
    portrait:
      "Périgord vert autour de Brantôme et de Ribérac, Périgord noir autour de Sarlat, vignes de Bergerac au sud : la Dordogne change de couleur d'une vallée à l'autre. On y vit surtout en maison : 84 % des logements. L'Insee y compte 89 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Gorges de l'Auvézère, à Savignac-Lédrier", text: "Un sentier au bord de la rivière, près de l'ancienne forge. Laisse demandée." },
        { name: "Sentier botanique de La Roche-Chalais", text: "Deux kilomètres à l'ombre, bien pour un chien âgé ou un jour de chaleur." },
        { name: "Voie verte de la vallée de l'Isle", text: "Du plat, et la rivière à côté, vers Saint-Astier et Mussidan." },
        { name: "La Dronne, autour de Ribérac", text: "Des sentiers, puis une baignade pour le chien." },
      ],
      rules: [
        "Les jardins de Marqueyssac et le château de Castelnaud accueillent les chiens.",
        "Aux jardins d'Eyrignac et à la Roque Saint-Christophe, le chien reste en laisse.",
      ],
      guides: [{ city: "Saint-Astier", slug: "saint-astier" }, { city: "Montcaret", slug: "montcaret" }],
    },
    see: [
      { name: "La vallée de la Vézère", text: "Lascaux IV à Montignac, puis les sites préhistoriques jusqu'aux Eyzies." },
      { name: "Sarlat", text: "La ville médiévale, ses ruelles et ses marchés." },
      { name: "Beynac et La Roque-Gageac", text: "Deux des Plus Beaux Villages de France, entre falaise et rivière." },
      { name: "Brantôme", text: "Une abbaye adossée à la falaise, au bord de la Dronne." },
      { name: "Domme", text: "Une bastide perchée au-dessus de la vallée de la Dordogne." },
      { name: "Périgueux et Bergerac", text: "Deux villes à taille humaine pour un jour de pluie ou de marché." },
    ],
    taste: [
      { name: "La noix du Périgord", text: "AOP, en cerneaux, en gâteau ou en huile." },
      { name: "La fraise du Périgord", text: "IGP, vendue pendant six mois de l'année." },
      { name: "La truffe noire", text: "Marchés contrôlés de décembre à février." },
      { name: "Le foie gras", text: "IGP Périgord. Les marchés au gras vont de novembre à mars." },
      { name: "Cèpes et châtaignes", text: "Les deux récoltes de l'automne en forêt." },
      { name: "Bergerac et Monbazillac", text: "Les vins du sud du département, le second est un blanc doux." },
    ],
    seasons: [
      { name: "En hiver", text: "Les marchés aux truffes et au gras donnent un but aux sorties. Indiquez comment marche le chauffage, et où est le bois si vous avez un poêle." },
      { name: "Au printemps et en été", text: "Potager, piscine, arrosage : dites ce que vous attendez, et à quelle fréquence. Le chien sort tôt le matin et profite de la rivière." },
      { name: "En automne", text: "Noix, châtaignes et cèpes. Une bonne saison pour un gardien qui aime marcher et cuisiner." },
    ],
    example:
      "Nous partons dix jours en mai. La maison est au calme, à un quart d'heure de Sarlat, avec un chien de huit ans et un potager à arroser le soir. Le samedi, allez au marché : les fraises arrivent. Nous vous laissons nos deux boucles de balade préférées.",
    sources: [
      { label: "Dordogne Périgord Tourisme", url: "https://www.dordogne-perigord-tourisme.fr/sinspirer/une-destination-aux-multiples-facettes/" },
      { label: "ses 13 lieux où aller avec un chien", url: "https://www.dordogne-perigord-tourisme.fr/preparer-son-sejour/top-13-lieux-dog-friendly-perigord-ou-partir-avec-votre-compagnon-a-quatre-pattes-en-dordogne/" },
      INAO,
      INSEE("24"),
    ],
  },
  savoie: {
    portrait:
      "Chambéry et le lac du Bourget à l'ouest, les Bauges et la Chartreuse tout près, puis les grandes vallées : Tarentaise, Maurienne, Beaufortain. En Savoie, 37 % des logements sont des résidences secondaires, et ceux qui vivent en station à l'année partent, eux aussi, aux vacances scolaires. L'Insee compte 98 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Voie verte du lac du Bourget", text: "Huit kilomètres au bord de l'eau entre Aix-les-Bains et Le Bourget-du-Lac. Laisse conseillée, les vélos y passent." },
        { name: "Hippodrome d'Aix-les-Bains", text: "Un tour d'un peu plus de deux kilomètres sur l'herbe, chien en laisse." },
        { name: "Alpage de Plan Lombardie", text: "Douze kilomètres faciles au départ de La Flachère, à Saint-Jean-de-Belleville." },
        { name: "Autour de la Vanoise", text: "Plus de 130 balades ouvertes aux chiens hors du cœur du parc, à choisir sur rando.vanoise.com." },
      ],
      rules: [
        "Le cœur du parc national de la Vanoise est interdit aux chiens, même en laisse. Vérifiez le tracé avant de partir.",
        "Au lac du Bourget, les plages surveillées sont interdites aux chiens.",
        "En alpage, un patou garde peut-être le troupeau : contournez, chien en laisse et sans le porter.",
      ],
      guides: [{ city: "Chambéry", slug: "chambery" }, { city: "Aix-les-Bains", slug: "aix-les-bains" }],
    },
    see: [
      { name: "Le lac du Bourget", text: "Dix-huit kilomètres de long. Aix-les-Bains sur une rive, l'abbaye de Hautecombe sur l'autre." },
      { name: "La Vanoise", text: "Le premier parc national français, créé en 1963." },
      { name: "Chambéry", text: "Le château des ducs de Savoie, les allées couvertes et la fontaine des Éléphants." },
      { name: "Les forts de l'Esseillon", text: "Des forts du 19e siècle au-dessus de la Maurienne, avec trois parcours à pied." },
      { name: "Bonneval-sur-Arc", text: "Un village de pierre en Haute-Maurienne, au pied du col de l'Iseran." },
      { name: "Conflans", text: "La cité médiévale au-dessus d'Albertville." },
    ],
    taste: [
      { name: "Le beaufort", text: "AOP. La coopérative laitière du Beaufortain se visite." },
      { name: "La tome des Bauges", text: "AOP, croûte grise et pâte fondante." },
      { name: "Les crozets", text: "De petites pâtes carrées nées en Tarentaise, souvent gratinées au fromage." },
      { name: "Les diots", text: "Des saucisses mijotées aux oignons et au vin blanc." },
      { name: "Apremont et Chignin", text: "Deux vins de Savoie, au sud de Chambéry." },
      { name: "Le gâteau de Savoie", text: "Un biscuit très léger, pour finir." },
    ],
    seasons: [
      { name: "En hiver", text: "Neige à dégager, chauffage à surveiller, pneus adaptés : écrivez-le dans l'annonce, le gardien viendra équipé." },
      { name: "Au printemps et en été", text: "Le lac d'un côté, les alpages de l'autre. Prévoyez les consignes du jardin et les heures de sortie du chien." },
      { name: "En automne", text: "La saison calme, idéale pour les longues absences. Dites si la route est vite enneigée." },
    ],
    example:
      "Nous partons une semaine pendant les vacances de février. L'appartement est à Bourg-Saint-Maurice, avec un chat à nourrir et à câliner. La gare est à dix minutes à pied, le chauffage est automatique, et nous laissons un beaufort au frais pour votre arrivée.",
    sources: [
      SMB,
      FROMAGES,
      { label: "France.fr, spécialités des Alpes", url: "https://www.france.fr/fr/article/5-specialites-de-montagne-a-gouter-absolument-dans-les-alpes/" },
      { label: "FFRandonnée, chiens et Vanoise", url: "https://www.ffrandonnee.fr/s-informer/actualites/randonner-avec-son-chien-dans-le-parc-de-la-vanoise" },
      { label: "emmenetonchien.com, lac du Bourget", url: "https://emmenetonchien.com/fiches/balade-rando-avec-un-chien/lac-du-bourget/" },
      { label: "Sallanches Mont-Blanc, conseils face aux patous", url: "https://sallanchesmontblanc.com/sites/default/files/Brochure%20Chiens_web.pdf" },
      INAO,
      INSEE("73"),
    ],
  },
  "haute-savoie": {
    portrait:
      "Le lac d'Annecy et les Aravis, le Léman et le Chablais, la vallée de l'Arve et le pays du Mont-Blanc : la Haute-Savoie se vit entre lacs et sommets. Près d'un logement sur quatre y est une résidence secondaire, et ceux qui vivent en station à l'année partent, eux aussi, aux vacances scolaires. L'Insee compte 403 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Le lac Vert, à Passy", text: "Une heure de marche facile. La baignade y est interdite aux animaux." },
        { name: "Charousse, aux Houches", text: "Deux heures vers un hameau d'alpage, face au mont Blanc." },
        { name: "La cascade du Dard, à Chamonix", text: "Deux heures en forêt, avec la cascade au bout." },
        { name: "La Croix des Salles, à Combloux", text: "Deux heures et demie, au-dessus du village." },
        { name: "Notre-Dame de la Gorge, aux Contamines", text: "Une heure et demie aller et retour jusqu'aux granges." },
      ],
      rules: [
        "Les réserves naturelles des Aiguilles Rouges, de Passy et de Sixt-Fer-à-Cheval sont interdites aux chiens. Aux Contamines-Montjoie, la laisse est obligatoire.",
        "À Annecy, les plages des Marquisats, de l'Impérial et d'Albigny sont interdites aux chiens. Ailleurs sur les rives, la laisse est obligatoire.",
        "L'hiver, les pistes de ski sont interdites aux chiens. Les itinéraires raquettes leur sont ouverts, hors réserves.",
      ],
      guides: [{ city: "Annecy", slug: "annecy" }, { city: "Megève", slug: "megeve" }, { city: "Annemasse", slug: "annemasse" }, { city: "Thonon-les-Bains", slug: "thonon-les-bains" }],
    },
    see: [
      { name: "Annecy et son lac", text: "Les canaux de la vieille ville, puis la voie verte le long de la rive ouest." },
      { name: "Chamonix", text: "Le train du Montenvers monte jusqu'à la mer de Glace." },
      { name: "Yvoire", text: "Une cité médiévale au bord du Léman, parmi les Plus Beaux Villages de France." },
      { name: "Le cirque du Fer-à-Cheval", text: "Près d'une trentaine de cascades, dans la vallée de Sixt." },
      { name: "La plage d'Excenevex", text: "Du sable naturel sur la rive française du Léman." },
      { name: "Le château de Menthon", text: "Des tours de conte de fées au-dessus du lac d'Annecy, dans la même famille depuis près de mille ans." },
    ],
    taste: [
      { name: "Le reblochon", text: "AOP, une pâte souple et crémeuse." },
      { name: "L'abondance", text: "AOP au goût de noisette. Fondu à l'ail et au vin blanc, il devient le berthoud." },
      { name: "Le chevrotin", text: "AOP, un fromage fermier au lait cru de chèvre." },
      { name: "La péla", text: "Pommes de terre, oignons et reblochon : l'ancêtre de la tartiflette, dans les Aravis." },
      { name: "Les rissoles", text: "De petits chaussons à la poire ou à la pomme." },
      { name: "La roussette de Frangy", text: "Un blanc AOP de l'ouest du département." },
    ],
    seasons: [
      { name: "En hiver", text: "Neige à dégager, chauffage à surveiller, accès parfois raide : écrivez-le dans l'annonce, le gardien viendra équipé." },
      { name: "Au printemps et en été", text: "Lacs et alpages. Précisez les sorties du chien : tôt le matin quand il fait chaud." },
      { name: "En automne", text: "Les stations se vident, les sentiers aussi. Une bonne période pour une garde longue." },
    ],
    example:
      "Nous partons une semaine pendant les vacances de février. La maison est à Combloux, face au mont Blanc, avec un chat qui vit surtout au coin du poêle. L'allée est à déneiger s'il tombe beaucoup, la pelle est dans l'entrée. Les départs de raquettes sont à cinq minutes.",
    sources: [
      { label: "Haute-Savoie Mont Blanc", url: "https://hautesavoiemontblanc-tourisme.com/" },
      SMB,
      FROMAGES,
      { label: "Routard, cuisine des Alpes", url: "https://www.routard.com/guide/alpes/1061/cuisine_et_boissons.htm" },
      { label: "mesinfos, spécialités de Haute-Savoie", url: "https://mesinfos.fr/auvergne-rhone-alpes/les-meilleures-specialites-de-haute-savoie-a-gouter-et-a-ramener-210593.html" },
      { label: "Sallanches Mont-Blanc, brochure chiens", url: "https://sallanchesmontblanc.com/sites/default/files/Brochure%20Chiens_web.pdf" },
      { label: "FFRandonnée, réserves naturelles", url: "https://www.ffrandonnee.fr/s-informer/actualites/le-bivouac-en-haute-savoie-pensez-a-faire-vos-reservations-dans-les-reserves-naturelles" },
      { label: "règles des rives d'Annecy", url: "https://www.mon-sejour-en-montagne.com/tutos/fortes-chaleurs-les-chiens-sont-ils-autorises-a-se-baigner-dans-le-lac-d-annecy/" },
      INAO,
      INSEE("74"),
    ],
  },
  rhone: {
    portrait:
      "Lyon et ses deux fleuves au centre, le Beaujolais et ses pierres dorées au nord, les monts du Lyonnais à l'ouest : on change de paysage en une demi-heure. On y fait souvent garder un appartement : 28 % des logements sont des maisons. Pour les sorties, l'Insee compte 119 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Le parc de Parilly, à Bron et Vénissieux", text: "Grand et boisé, ouvert aux chiens en laisse. Un espace canin les attend au parc Alpestre." },
        { name: "Le domaine de Lacroix-Laval, à Marcy-l'Étoile", text: "Des bois et des prairies à l'ouest de Lyon, avec une aire d'agilité près de l'entrée Varenne." },
        { name: "Le Grand Parc Miribel Jonage, à Vaulx-en-Velin", text: "Des lacs et plus de 50 kilomètres de sentiers balisés, chien en laisse." },
        { name: "La Feyssine, à Villeurbanne", text: "Un parc resté sauvage au bord du Rhône, pour la sortie du matin." },
      ],
      rules: [
        "Dans les parcs de Lyon et de la Métropole, le chien reste en laisse, sauf dans les espaces canins.",
        "À Parilly, les aires de jeux et la plaine des sports sont interdites aux chiens. Ceux de catégorie 1 le sont dans tout le parc, ceux de catégorie 2 portent une muselière.",
      ],
      guides: [{ city: "Lyon", slug: "lyon" }, { city: "Villeurbanne", slug: "villeurbanne" }, { city: "Villefranche-sur-Saône", slug: "villefranche-sur-saone" }, { city: "Beaujolais", slug: "beaujolais" }],
    },
    see: [
      { name: "Le Vieux-Lyon et Fourvière", text: "Les traboules, puis la montée jusqu'à la basilique et sa vue sur la ville." },
      { name: "Oingt", text: "Le seul village du Rhône parmi les Plus Beaux Villages de France." },
      { name: "Les autres villages des pierres dorées", text: "Ternand, Châtillon, Charnay : des murs ocre qui changent avec la lumière." },
      { name: "Le mont Brouilly", text: "Une colline de vignes au milieu des crus du Beaujolais." },
      { name: "Les monts du Lyonnais", text: "Des sentiers au vert, et les Alpes au loin par temps clair." },
      { name: "Saint-Symphorien-sur-Coise", text: "Un bourg perché au sud-ouest du département, classé Plus Beau Détour de France." },
    ],
    taste: [
      { name: "La quenelle de brochet", text: "Moelleuse, avec une sauce Nantua." },
      { name: "Le saucisson brioché", text: "Cuit dans sa brioche, qui prend le goût du jus." },
      { name: "La cervelle de canut", text: "Du fromage blanc, de l'ail, de la ciboulette et du persil." },
      { name: "La tarte à la praline", text: "Rose vif, dans toutes les vitrines." },
      { name: "Les bugnes", text: "Des beignets de Mardi gras, craquants ou moelleux." },
      { name: "Beaujolais et coteaux du Lyonnais", text: "Deux vignobles AOP aux portes de Lyon." },
    ],
    seasons: [
      { name: "En hiver", text: "Les bouchons, les musées, les berges au calme. Indiquez le code de l'immeuble, le chauffage et la place où se garer." },
      { name: "Au printemps et en été", text: "La ville chauffe vite : dites où sont le ventilateur et l'ombre, et à quelles heures arroser les plantes du balcon." },
      { name: "En automne", text: "Les vendanges dans le Beaujolais, et les parcs qui changent de couleur. Le bon moment pour un week-end prolongé." },
    ],
    example:
      "Nous partons une semaine en février. L'appartement est à la Croix-Rousse, au troisième étage, avec une chatte qui dort sur le radiateur. Le métro est à cinq minutes, la boulangerie en bas. Un dimanche, allez marcher à Oingt : la lumière y est belle, même l'hiver.",
    sources: [
      { label: "Métropole de Lyon, mon chien au parc de Parilly", url: "https://www.grandlyon.com/fileadmin/user_upload/media/pdf/environnement/parcs/20230502_parcparilly_chien.pdf" },
      { label: "Lyon Tourisme, Lyon avec un chien", url: "https://www.visiterlyon.com/lyon-pratique/bons-plans/lyon-avec-un-chien" },
      { label: "Lyon Tourisme, les spécialités", url: "https://www.visiterlyon.com/se-regaler/bons-plans/les-specialites-de-la-cuisine-lyonnaise" },
      { label: "Lyon Tourisme, les pierres dorées", url: "https://www.visiterlyon.com/decouvrir/autour-de-lyon/beaujolais-des-pierres-dorees" },
      { label: "Routard, le Rhône", url: "https://www.routard.com/fr/guide/france/lyon-et-ses-environs/rhone" },
      INAO,
      INSEE("69"),
    ],
  },
  var: {
    portrait:
      "La côte de Bandol à Fréjus, les châtaigniers des Maures juste derrière, puis la Provence Verte et le Verdon tout au nord : le Var est bien plus vaste que ses plages. Un logement sur quatre y est une résidence secondaire. L'Insee compte 81 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Les plages de Ramatuelle", text: "La commune ouvre toutes ses plages aux chiens tenus en laisse." },
        { name: "La plage du Mérou, à Hyères", text: "Un coin de plage ouvert aux chiens depuis l'été 2022." },
        { name: "Les sentiers de Porquerolles", text: "Le chien prend le bateau, puis marche en laisse sur les chemins de l'île." },
        { name: "Les Maures, autour de Collobrières", text: "Des pistes sous les chênes-lièges et les châtaigniers, surtout hors saison." },
      ],
      rules: [
        "À Porquerolles, les plages sont interdites aux chiens. Sur l'île de Port-Cros, leur accès est réglementé : renseignez-vous à la Maison du parc.",
        "L'été, une carte publiée chaque soir par l'État dit quels massifs forestiers restent ouverts le lendemain.",
        "Les règles des plages changent d'une commune et d'une année à l'autre. Lisez le panneau, ou appelez la mairie.",
      ],
      guides: [{ city: "Toulon", slug: "toulon" }, { city: "Fréjus", slug: "frejus" }, { city: "Saint-Cyr-sur-Mer", slug: "st-cyr-sur-mer" }, { city: "Barjols", slug: "barjols" }],
    },
    see: [
      { name: "Les gorges du Verdon", text: "Un canyon aux falaises hautes de 250 à 700 mètres, et le lac de Sainte-Croix au bout." },
      { name: "L'abbaye du Thoronet", text: "Une abbaye cistercienne du 12e siècle, toute en pierre, au milieu des bois." },
      { name: "Bormes-les-Mimosas", text: "Un village perché, à voir en février quand les mimosas sont en fleur." },
      { name: "L'île de Porquerolles", text: "À quelques minutes de bateau d'Hyères, à parcourir à pied ou à vélo." },
      { name: "La chartreuse de la Verne", text: "Un monastère caché dans la forêt des Maures." },
      { name: "La cathédrale de Fréjus", text: "Son baptistère compte parmi les plus anciens monuments chrétiens de Provence." },
    ],
    taste: [
      { name: "La figue de Solliès", text: "AOP, violette et parfumée, à la fin de l'été." },
      { name: "La châtaigne de Collobrières", text: "Fêtée en octobre dans tout le massif des Maures." },
      { name: "La tarte tropézienne", text: "Une brioche au sucre garnie de crème, née à Saint-Tropez." },
      { name: "Le vin de Bandol", text: "AOP, réputé pour ses rouges de garde." },
      { name: "Les côtes de Provence", text: "Le rosé des tables d'été, et des blancs à découvrir." },
      { name: "Le miel de Provence", text: "IGP, lavande ou toutes fleurs, sur les marchés." },
    ],
    seasons: [
      { name: "En hiver", text: "Douceur, mimosas et plages vides. Le jardin demande peu, le chien profite du sable là où il est admis." },
      { name: "Au printemps et en été", text: "Piscine, arrosage, chaleur : donnez les gestes et les horaires. Indiquez aussi quoi faire en cas d'alerte incendie." },
      { name: "En automne", text: "La mer est encore bonne et les châtaignes arrivent. Une belle saison pour une garde de deux ou trois semaines." },
    ],
    example:
      "Nous partons quinze jours en octobre. La maison est près de Cotignac, avec deux chats et une piscine à surveiller. La mer est à une petite heure. Prenez une journée pour Collobrières : c'est la fête de la châtaigne.",
    sources: [
      { label: "Côte d'Azur France, Porquerolles", url: "https://cotedazurfrance.fr/offres/ile-de-porquerolles-hyeres-fr-4217260/" },
      { label: "parc national de Port-Cros, risque incendie", url: "https://www.portcros-parcnational.fr/sites/portcros-parcnational.fr/files/documents/news/cp_prevention_incendie.pdf" },
      { label: "Plages.tv, chiens dans le Var", url: "https://www.plages.tv/chiens/liste-var" },
      { label: "Fréquence Sud, plages et chiens", url: "https://www.frequence-sud.fr/art-84917-les_plages_accessibles_aux_chiens_dans_le_var_var" },
      { label: "carte touristique du Var", url: "https://gassin.eu/wp-content/uploads/2026/07/carte-touristique-le-var.pdf" },
      INAO,
      INSEE("83"),
    ],
  },
  gironde: {
    portrait:
      "Bordeaux et ses vignes, l'estuaire, le bassin d'Arcachon, puis les pins et les longues plages de l'océan : la Gironde est un département où l'on vit dehors. Six logements sur dix sont des maisons. L'Insee compte 260 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Le domaine de Certes et Graveyron, à Audenge", text: "Des digues entre les bassins et les oiseaux, chien en laisse." },
        { name: "La plage de La Salie Sud, à La Teste-de-Buch", text: "Une plage océane ouverte aux chiens toute l'année." },
        { name: "Le sentier du littoral, à Lanton et Gujan-Mestras", text: "Le bassin à marée basse, d'un port ostréicole à l'autre. Laisse demandée." },
        { name: "Les bords de Leyre, à Mios", text: "De l'ombre et de l'eau douce, chien en laisse." },
      ],
      rules: [
        "Les plages de Lège-Cap-Ferret sont interdites aux chiens toute l'année, côté bassin comme côté océan. Celles d'Arcachon leur sont ouvertes du 1er octobre au 30 avril.",
        "Le banc d'Arguin, la réserve ornithologique du Teich et les prés salés d'Arès sont interdits aux animaux, même en laisse.",
        "Sur la dune du Pilat, le chien est toléré en laisse. La plage à son pied lui est interdite.",
      ],
      guides: [{ city: "Bordeaux", slug: "bordeaux" }, { city: "Bègles", slug: "begles" }, { city: "Andernos-les-Bains", slug: "andernos-les-bains" }, { city: "Le Tuzan", slug: "le-tuzan" }],
    },
    see: [
      { name: "La dune du Pilat", text: "La plus haute d'Europe, entre la forêt et l'océan." },
      { name: "Saint-Émilion", text: "Une cité médiévale au milieu des vignes, au patrimoine mondial." },
      { name: "La citadelle de Blaye", text: "Une place forte de Vauban au-dessus de l'estuaire, au patrimoine mondial elle aussi." },
      { name: "La route des châteaux du Médoc", text: "Margaux, Pauillac, Saint-Estèphe : 80 kilomètres de vignes vers la pointe de Grave." },
      { name: "Le marché des Capucins", text: "Le ventre de Bordeaux, à faire un matin, le ventre vide." },
      { name: "Saint-Macaire", text: "Un bourg médiéval au bord de la Garonne." },
    ],
    taste: [
      { name: "Les huîtres du bassin", text: "À la cabane de l'ostréiculteur, avec du pain et un verre de blanc." },
      { name: "Le canelé", text: "Croustillant dehors, moelleux dedans." },
      { name: "L'agneau de Pauillac", text: "IGP, l'agneau de lait du Médoc." },
      { name: "Le bœuf de Bazas", text: "IGP, au sud du département." },
      { name: "L'entrecôte à la bordelaise", text: "Grillée aux sarments de vigne, avec des échalotes." },
      { name: "Médoc, Graves et Saint-Émilion", text: "Trois noms parmi les nombreux AOP du Bordelais." },
    ],
    seasons: [
      { name: "En hiver", text: "Les plages rendues aux promeneurs, et aux chiens dans plusieurs communes. Dites comment démarre le poêle ou la chaudière." },
      { name: "Au printemps et en été", text: "La route des plages se charge : indiquez vos heures et vos raccourcis. En forêt, rappelez les règles contre le feu." },
      { name: "En automne", text: "Vendanges, cèpes, lumière sur le bassin. Pensez à parler des feuilles et de la gouttière si la maison est sous les pins." },
    ],
    example:
      "Nous partons trois semaines en septembre. La maison est à Audenge, sous les pins, avec une chienne de six ans qui adore l'eau. Le domaine de Certes est à dix minutes, chien en laisse. Vous aurez les vélos, et l'adresse de notre ostréiculteur.",
    sources: [
      { label: "Office de tourisme d'Arcachon, le bassin avec un animal (2023)", url: "https://www.arcachon.com/app/uploads/arcachon/2023/06/Vacances-BA-animaux-domestiques-1.pdf" },
      { label: "emmenetonchien.com, dune du Pilat", url: "https://emmenetonchien.com/fiches/balade-rando-avec-un-chien/dune-du-pilat/" },
      { label: "France.fr, Bordeaux et sa région", url: "https://www.france.fr/fr/destination/bordeaux/" },
      { label: "France.fr, le vignoble", url: "https://www.france.fr/fr/bordeaux/article/le-vignoble-de-bordeaux" },
      INAO,
      INSEE("33"),
    ],
  },
  "alpes-maritimes": {
    portrait:
      "La mer d'un côté, les sommets du Mercantour de l'autre, et des villages perchés entre les deux. Les trois quarts des logements des Alpes-Maritimes sont des appartements, et un sur quatre est une résidence secondaire. Un gardien y trouve la plage le matin et la montagne l'après-midi.",
    dogs: {
      walks: [
        { name: "Les plages de Lenval et de La Lanterne, à Nice", text: "Deux plages aménagées pour les chiens, à l'ouest de la ville." },
        { name: "Les îles de Lérins, face à Cannes", text: "Sainte-Marguerite et Saint-Honorat se rejoignent en bateau. Les chiens y ont accès aux plages." },
        { name: "Les villages autour du Mercantour", text: "Dans l'aire d'adhésion du parc, le chien marche en laisse." },
        { name: "Les aires canines de Nice", text: "La ville en a ouvert quatorze, pour courir sans laisse." },
      ],
      rules: [
        "Le cœur du parc national du Mercantour est interdit aux chiens, même en laisse.",
        "À Nice, les plages autres que Lenval et La Lanterne sont interdites aux chiens. Dans les jardins, ils restent en laisse et sur les allées.",
        "Du 15 avril au 30 juin, en forêt, la laisse est obligatoire dès qu'on quitte les allées.",
      ],
      guides: [{ city: "Nice", slug: "nice" }, { city: "Biot", slug: "biot" }, { city: "La Colle-sur-Loup", slug: "la-colle-sur-loup" }, { city: "Spéracèdes", slug: "speracedes" }],
    },
    see: [
      { name: "Èze", text: "Un nid d'aigle à 427 mètres, avec un jardin exotique au-dessus de la mer." },
      { name: "Saint-Paul-de-Vence", text: "Un village de remparts, aimé des peintres." },
      { name: "Gourdon", text: "Parmi les Plus Beaux Villages de France, avec toute la côte à ses pieds." },
      { name: "La vallée des Merveilles", text: "Des milliers de gravures préhistoriques au pied du mont Bego." },
      { name: "Le Vieux-Nice et le cours Saleya", text: "Le marché aux fleurs le matin, les ruelles ensuite." },
      { name: "Menton", text: "Des façades colorées, et la Fête du citron à la fin de l'hiver." },
    ],
    taste: [
      { name: "La socca", text: "Une galette de pois chiches, à manger brûlante." },
      { name: "La pissaladière", text: "Oignons fondus, anchois et olives sur une pâte à pain." },
      { name: "Le pan bagnat", text: "La salade niçoise dans un pain rond, parfait pour la plage." },
      { name: "Le citron de Menton", text: "IGP, doux et très parfumé." },
      { name: "L'olive de Nice", text: "AOP, petite et noire, en huile ou à l'apéritif." },
      { name: "La tourte aux blettes", text: "Elle existe en version salée et en version sucrée." },
    ],
    seasons: [
      { name: "En hiver", text: "Soleil sur la côte et neige à une heure de route. Précisez où se garer, et comment régler le chauffage de l'immeuble." },
      { name: "Au printemps et en été", text: "Il fait chaud tôt : dites à quelle heure fermer les volets et sortir le chien. Donnez le badge et les horaires de la piscine s'il y en a une." },
      { name: "En automne", text: "La mer garde sa chaleur, les grosses pluies arrivent parfois. Laissez le numéro du syndic et l'emplacement de l'arrivée d'eau." },
    ],
    example:
      "Nous partons dix jours en février. L'appartement est à Nice, près du port, avec un vieux chat très tranquille. Le tram est au coin de la rue, la mer à cinq minutes. Allez voir Menton : c'est la saison des citrons.",
    sources: [
      { label: "Nice Côte d'Azur, plages et chiens", url: "https://www.explorenicecotedazur.com/preparer/ma-nice-cote-dazur/pet-friendly/plages-pet-friendly/" },
      { label: "Nice Côte d'Azur, règles pour les chiens", url: "https://www.explorenicecotedazur.com/sejourner/votre-sejour-pet-friendly/infos-pratiques-pet-friendly/" },
      { label: "Ville de Nice, avoir un chien en ville", url: "https://www.nice.fr/fr/l-animal-dans-la-ville/les-espaces-dedies-aux-chiens" },
      { label: "Fréquence Sud, plages et chiens", url: "https://www.frequence-sud.fr/art-84918-les_plages_accessibles_aux_chiens_dans_les_alpes-maritimes_alpes_maritimes" },
      { label: "Côte d'Azur France, villages perchés", url: "https://cotedazurfrance.fr/decouvrir/villages/villages-perches/" },
      INAO,
      INSEE("06"),
    ],
  },
  "bouches-du-rhone": {
    portrait:
      "Marseille et ses calanques, Aix au pied de la Sainte-Victoire, les Alpilles, puis la Camargue à perte de vue : les Bouches-du-Rhône réunissent la ville et de vrais grands espaces. On y habite surtout à l'année, les résidences secondaires ne dépassant pas 5 % des logements.",
    dogs: {
      walks: [
        { name: "Le parc Pastré, à Marseille", text: "En laisse dans la partie basse, libre au-delà du canal. De l'ombre, et les collines au bout." },
        { name: "La digue de Tarascon", text: "Une boucle d'environ neuf kilomètres, avec une halte à La Brèche où le chien peut se baigner." },
        { name: "Le massif des Costes, autour de Vernègues", text: "Neuf itinéraires entre pins et oliviers." },
        { name: "La plage Napoléon, à Port-Saint-Louis-du-Rhône", text: "Une immense plage de Camargue, ouverte aux chiens en laisse hors de la zone surveillée." },
        { name: "La draille des Cinq Gorges, aux Saintes-Maries-de-la-Mer", text: "Un chemin à plat dans la Camargue des chevaux et des oiseaux." },
      ],
      rules: [
        "Dans les Calanques et sur les îles du Frioul, le chien est admis, toujours en laisse. Prenez beaucoup d'eau, l'ombre est rare.",
        "Du 1er juin au 30 septembre, l'accès aux massifs dépend du risque d'incendie. Consultez la carte la veille, massif par massif.",
        "À Marseille, les plages, parcs et jardins sont en général interdits aux chiens, sauf ceux de la liste de la ville.",
      ],
      guides: [{ city: "Marseille", slug: "marseille" }, { city: "Aix-en-Provence", slug: "aix-en-provence" }, { city: "Arles", slug: "arles" }],
    },
    see: [
      { name: "Les calanques de Marseille et de Cassis", text: "À pied par temps frais, ou en bateau depuis le port." },
      { name: "Les Baux-de-Provence", text: "Un village de pierre dans les Alpilles, parmi les Plus Beaux Villages de France." },
      { name: "Arles", text: "Les arènes romaines, et les Rencontres de la photographie l'été." },
      { name: "La Camargue", text: "Des rizières, des marais salants, des chevaux et des flamants roses." },
      { name: "La montagne Sainte-Victoire", text: "Celle que Cézanne a peinte sans se lasser." },
      { name: "Le cours Mirabeau, à Aix", text: "Les platanes, les fontaines et les terrasses." },
    ],
    taste: [
      { name: "La bouillabaisse", text: "La soupe de poissons des pêcheurs marseillais, servie avec sa rouille." },
      { name: "Les navettes", text: "Des biscuits de Marseille à la fleur d'oranger." },
      { name: "Les calissons d'Aix", text: "Amande et melon confit, sous un glaçage blanc." },
      { name: "L'huile d'olive de la vallée des Baux", text: "AOP, celle des Alpilles." },
      { name: "Le riz de Camargue", text: "IGP, blanc, rouge ou noir." },
      { name: "La brousse du Rove", text: "AOP, un fromage de chèvre frais, à manger dans la journée." },
    ],
    seasons: [
      { name: "En hiver", text: "La meilleure saison pour marcher dans les calanques. Dites ce qu'il faut rentrer ou attacher les jours de mistral." },
      { name: "Au printemps et en été", text: "Dès juin, les massifs ferment parfois : donnez deux idées de sortie en ville ou en bord de mer pour ces jours-là." },
      { name: "En automne", text: "La chaleur retombe et les olives mûrissent. Une période agréable pour s'installer deux semaines." },
    ],
    example:
      "Nous partons douze jours en avril. La maison est à Pélissanne, avec un chien de quatre ans et trois poules. Les balades partent du village, et Aix est à une demi-heure. Vous aurez les œufs du matin et l'huile d'olive d'un ami.",
    sources: [
      { label: "Marseille Tourisme, avec un chien", url: "https://www.marseille-tourisme.com/organisez-votre-sejour/visiter-marseille-avec-un-chien/" },
      { label: "My Provence, balades avec son chien", url: "https://www.myprovence.fr/ca-s-agite-dans-le-local/au-grand-air/top/bouches-du-rhone/partir-en-balade-avec-son-chien" },
      { label: "parc national des Calanques, réglementation", url: "https://calanques-parcnational.fr/fr/reglementations-terre-calanques-de-marseille-cassis-la-ciotat-iles-frioul" },
      { label: "Plages.tv, chiens dans les Bouches-du-Rhône", url: "https://www.plages.tv/chiens/liste-bouches-du-rhone" },
      { label: "My Provence, délices de Provence", url: "https://www.myprovence.fr/ca-s-agite-dans-le-local/passez-a-table/micro-voyage/bouches-du-rhone/delices-de-provence" },
      INAO,
      INSEE("13"),
    ],
  },
};
