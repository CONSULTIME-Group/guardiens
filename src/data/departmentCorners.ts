/**
 * Lot DEP10 : « Confier sa maison dans le X, coin par coin ».
 * Écrit pour un propriétaire. Une règle pour les chiens vient d'une mairie, d'un
 * département, d'un parc ou d'un office de tourisme, et dit la même chose que nos guides.
 * Le nombre de gardiens n'est jamais écrit ici : il est lu en base (src/hooks/useCornerSitters.ts).
 * Les dates de vacances se renouvellent chaque année scolaire.
 */
export interface Corner {
  name: string;
  /** Point de comptage : « gardiens inscrits à moins de 30 km de ... ». */
  near: { of: string; lat: number; lng: number };
  dog: string;
  enjoy: string;
  write: string;
  guides: { label: string; slug: string }[];
}
export interface CornerDate { title: string; text: string; /** Dernier jour affiché, AAAA-MM-JJ. */ until?: string }
export interface DepartmentCorners { lead: string; corners: Corner[]; dates: CornerDate[]; sources: { label: string; url: string }[] }

const VACANCES = { label: "Calendrier scolaire, Éducation nationale", url: "https://www.education.gouv.fr/calendrier-scolaire-100148" };
const METEO = (station: string) => ({ label: `Météo-France, moyennes 1991-2020, ${station}`, url: "https://meteo.data.gouv.fr" });

export const DEPARTMENT_CORNERS: Record<string, DepartmentCorners> = {
  rhone: {
    lead: "Un appartement à la Croix-Rousse et une ferme du Beaujolais se confient différemment. Voici ce qu'un gardien trouvera autour de chez vous, et ce qu'il aimera savoir avant d'arriver.",
    corners: [
      {
        name: "Lyon et sa couronne",
        near: { of: "de Lyon", lat: 45.757, lng: 4.832 },
        dog: "En laisse au parc de la Tête d'Or (1 mètre au plus), à Gerland et à Blandan. La Tête d'Or et Gerland ont une aire pour courir sans laisse. Ailleurs, lisez le panneau : la plupart des parcs de la Ville sont en principe fermés aux chiens. À Villeurbanne, deux espaces verts seulement les accueillent, dont la Feyssine.",
        enjoy: "Les traboules du Vieux-Lyon, la vue de Fourvière, puis une quenelle ou une cervelle de canut dans un bouchon.",
        write: "L'étage, le code, où se garer, et le parc où votre chien a ses habitudes.",
        guides: [{ label: "Sortir avec un chien à Lyon", slug: "lyon" }, { label: "À Villeurbanne", slug: "villeurbanne" }],
      },
      {
        name: "Le Beaujolais et les pierres dorées",
        near: { of: "de Belleville", lat: 46.108, lng: 4.748 },
        dog: "La voie verte relie Belleville à Beaujeu : 15 kilomètres sur une ancienne voie ferrée, au milieu des vignes. Chien en laisse, car on y croise des vélos et des rollers. À Villefranche, les parcs sont fermés aux chiens, qui ont leurs propres espaces pour courir.",
        enjoy: "Oingt et ses murs ocre, le mont Brouilly pour la vue, un cru du Beaujolais chez le vigneron.",
        write: "La distance jusqu'aux commerces, si une voiture est nécessaire, et comment se chauffe la maison.",
        guides: [{ label: "Balades dans le Beaujolais", slug: "beaujolais" }, { label: "À Villefranche-sur-Saône", slug: "villefranche-sur-saone" }],
      },
      {
        name: "Les monts du Lyonnais",
        near: { of: "d'Yzeron, Lyon compris", lat: 45.707, lng: 4.59 },
        dog: "Le lac du Ronzey, à Yzeron, accueille les chiens en laisse. Les sentiers partent du village et montent vers les crêtes, avec les Alpes au loin par temps clair.",
        enjoy: "Saint-Symphorien-sur-Coise, un bourg perché, et les vins des coteaux du Lyonnais.",
        write: "L'état de la route quand il gèle, le bois à rentrer, le temps qu'il faut pour rejoindre Lyon.",
        guides: [{ label: "Balades dans les monts du Lyonnais", slug: "monts-du-lyonnais" }],
      },
      {
        name: "Le sud, de Givors à Condrieu",
        near: { of: "de Condrieu", lat: 45.464, lng: 4.768 },
        dog: "À Givors, on se promène en laisse sur les berges du Gier et au parc de la Maison du fleuve Rhône. La Ville classe le parc du Moulin en accès libre pour les chiens. Cinq autres espaces leur sont fermés.",
        enjoy: "Les vignes en terrasses de la Côte-Rôtie et de Condrieu, et la ViaRhôna à vélo.",
        write: "L'arrosage du jardin, le portail, et la gare ou l'arrêt de car le plus proche.",
        guides: [{ label: "Balades à Givors", slug: "givors" }],
      },
    ],
    dates: [
      { title: "13 février au 1er mars 2027", until: "2027-03-01", text: "Vacances d'hiver à Lyon. Dites comment régler le chauffage. Il gèle environ 44 jours par an près de Lyon : montrez où couper l'eau du jardin." },
      { title: "10 au 26 avril 2027", until: "2027-04-26", text: "Vacances de printemps. Le jardin redémarre : notez ce qu'il faut arroser, et ce qu'il vaut mieux laisser tranquille." },
      { title: "Tout l'été", text: "Environ 33 jours par an à 30 °C ou plus. Donnez l'heure des volets, l'endroit le plus frais pour vos animaux, et les heures de sortie du chien, tôt le matin." },
      { title: "Autour du 8 décembre", text: "La Fête des Lumières remplit le centre de Lyon. Prévenez votre gardien s'il doit se garer ou traverser la presqu'île." },
    ],
    sources: [
      { label: "Ville de Lyon, la place du chien en ville", url: "https://oye.participer.lyon.fr/processes/chiensenville" },
      { label: "Ville de Villeurbanne, mon chien en ville", url: "https://www.villeurbanne.fr/fiches-pratiques/cabinet-du-maire/mon-chien-en-ville" },
      { label: "Métropole de Lyon, données Parcs et jardins", url: "https://data.grandlyon.com/portail/fr/jeux-de-donnees/parcs-et-jardins-de-la-metropole-de-lyon/info" },
      { label: "AF3V, voie verte du Beaujolais", url: "https://www.af3v.org/les-voies-vertes/voies/127-voie-verte-du-beaujolais/" },
      { label: "Offices de tourisme des monts du Lyonnais, lac du Ronzey", url: "https://www.montsdulyonnaistourisme.fr/content/uploads/2020/08/article-spots-piquenique-mdl2020.pdf" },
      METEO("Saint-Genis-Laval"),
      VACANCES,
    ],
  },
  gironde: {
    lead: "Une échoppe bordelaise, une villa sous les pins ou une maison dans les vignes : chaque coin de Gironde a ses habitudes. Voici ce qu'un gardien trouvera autour de chez vous, et ce qu'il aimera savoir avant d'arriver.",
    corners: [
      {
        name: "Bordeaux et sa métropole",
        near: { of: "de Bordeaux", lat: 44.838, lng: -0.579 },
        dog: "En laisse, le chien entre dans tous les espaces verts de la Ville, hors cimetières et aires de jeux, en restant dans les allées. Pour courir, dix-neuf parcs à chiens l'attendent. Le plus grand se trouve au parc Rivière.",
        enjoy: "Le miroir d'eau et les quais, le marché des Capucins un samedi matin, et un canelé encore tiède.",
        write: "Le tram le plus proche, la règle de stationnement de votre rue, et la cour ou le balcon où l'on respire l'été.",
        guides: [{ label: "Sortir avec un chien à Bordeaux", slug: "bordeaux" }, { label: "À Bègles", slug: "begles" }],
      },
      {
        name: "Le bassin d'Arcachon",
        near: { of: "d'Audenge", lat: 44.684, lng: -1.013 },
        dog: "Le domaine de Certes et Graveyron, à Audenge, se parcourt en laisse, entre digues et oiseaux. À La Teste, la plage de La Salie Sud est ouverte aux chiens toute l'année. Celles d'Arcachon le sont du 1er octobre au 30 avril, celles de Lège-Cap-Ferret jamais.",
        enjoy: "La dune du Pilat au lever du jour, une cabane d'ostréiculteur, le tour du bassin à vélo.",
        write: "Les heures où la route se charge, où ranger les vélos, et la plage où votre chien a le droit d'aller.",
        guides: [{ label: "Balades à Andernos-les-Bains", slug: "andernos-les-bains" }],
      },
      {
        name: "Le Médoc et l'océan",
        near: { of: "de Lacanau", lat: 44.977, lng: -1.077 },
        dog: "À Lacanau, les plages de l'océan accueillent les chiens en laisse d'octobre à avril. Elles leur sont fermées du 1er mai au 30 septembre. En forêt, du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées.",
        enjoy: "La route des châteaux, de Margaux à Saint-Estèphe, les lacs, et un agneau de Pauillac à table.",
        write: "La distance jusqu'au premier commerce, le bois pour le poêle, et ce qu'il faut faire en cas d'alerte incendie.",
        guides: [],
      },
      {
        name: "L'est, de Saint-Émilion à Langon",
        near: { of: "de Libourne", lat: 44.915, lng: -0.244 },
        dog: "La plaine des Dagueys, à Libourne, est ouverte aux chiens toute l'année, au bord d'un lac. À Saint-Émilion, la commune a installé des points d'eau et des distributeurs de sacs pour les promenades en laisse.",
        enjoy: "Saint-Émilion hors saison, les bastides de l'Entre-deux-Mers, Saint-Macaire et les coteaux de Sauternes.",
        write: "Le chemin d'accès, les tracteurs au moment des vendanges, et les commerces ouverts le lundi.",
        guides: [{ label: "Balades à Saillans", slug: "saillans" }, { label: "À Baigneaux", slug: "baigneaux" }],
      },
    ],
    dates: [
      { title: "13 février au 1er mars 2027", until: "2027-03-01", text: "Vacances d'hiver en Gironde. L'air est humide : expliquez le chauffage, l'aération et le poêle. Il gèle environ 26 jours par an près de Bordeaux." },
      { title: "10 au 26 avril 2027", until: "2027-04-26", text: "Vacances de printemps. Le pollen de pin recouvre tout et l'herbe pousse vite : dites ce que vous attendez vraiment pour le jardin." },
      { title: "Tout l'été", text: "Environ 31 jours par an à 30 °C ou plus. Donnez l'heure des volets, les horaires de sortie du chien, et les consignes si la maison touche la forêt." },
      { title: "Septembre et octobre", text: "Les vendanges, une mer encore douce et des plages plus calmes. Une belle période pour confier la maison deux ou trois semaines." },
    ],
    sources: [
      { label: "Ville de Bordeaux, les chiens dans la vie urbaine", url: "https://www.bordeaux.fr/le-mag/les-chiens-dans-la-vie-urbaine-comment-harmoniser-notre-cohabitation" },
      { label: "Office de tourisme d'Arcachon, le bassin avec un animal (2023)", url: "https://www.arcachon.com/app/uploads/arcachon/2023/06/Vacances-BA-animaux-domestiques-1.pdf" },
      { label: "emmenetonchien.com, plages de Lacanau (juin 2026)", url: "https://emmenetonchien.com/fiches/plage-chien-autorise/plage-sud-de-lacanau-ocean/" },
      { label: "Service-Public, chiens en forêt", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17343" },
      { label: "Office de tourisme de Saint-Émilion, avec son chien", url: "https://www.saint-emilion-tourisme.com/uploads/brochure/fr-compresse-le-toutourisme-dans-le-grand-saint-emilionnais-6a1e8d651a822918637845.pdf" },
      METEO("Talence"),
      VACANCES,
    ],
  },
  "bouches-du-rhone": {
    lead: "Un appartement près du Vieux-Port, un mas des Alpilles ou une maison en Camargue demandent des consignes très différentes. Voici ce qu'un gardien trouvera autour de chez vous, et ce qu'il aimera savoir avant d'arriver.",
    corners: [
      {
        name: "Marseille et les calanques",
        near: { of: "de Marseille", lat: 43.296, lng: 5.37 },
        dog: "La Ville ouvre 44 de ses 65 parcs aux chiens. Borély et le parc du 26e Centenaire leur sont fermés, comme les plages, toute l'année. Pour courir : Longchamp ou le Pharo, qui ont leur espace canin. Dans les calanques, le chien reste en laisse sur les sentiers balisés.",
        enjoy: "Le Panier, le Vieux-Port au retour des pêcheurs, une bouillabaisse, et les navettes à la fleur d'oranger.",
        write: "Le métro ou le tram le plus proche, où se garer, et ce qu'il faut rentrer les jours de mistral.",
        guides: [{ label: "Sortir avec un chien à Marseille", slug: "marseille" }],
      },
      {
        name: "Aix et la Sainte-Victoire",
        near: { of: "d'Aix-en-Provence", lat: 43.529, lng: 5.447 },
        dog: "À Aix, la laisse est obligatoire dans la rue comme dans les parcs, et un parc canin se trouve près du centre. Dans la réserve naturelle de Sainte-Victoire, les chiens sont admis en laisse.",
        enjoy: "Le cours Mirabeau, les marchés, la montagne de Cézanne, et des calissons pour la route.",
        write: "L'entretien de la piscine s'il y en a une, l'arrosage, et le chemin de promenade le plus à l'ombre.",
        guides: [{ label: "Sortir avec un chien à Aix-en-Provence", slug: "aix-en-provence" }],
      },
      {
        name: "Les Alpilles et le pays de Salon",
        near: { of: "de Salon-de-Provence", lat: 43.64, lng: 5.097 },
        dog: "Le massif des Costes compte neuf itinéraires à faire avec un chien, entre Alleins, Aurons, La Barben, Pélissanne et Vernègues. L'été, vérifiez la veille si le massif est ouvert.",
        enjoy: "Les Baux-de-Provence, un moulin à huile de la vallée des Baux, les ruelles de Saint-Rémy.",
        write: "Le portail, les volets, le numéro du pisciniste, et la conduite à tenir en cas d'alerte incendie.",
        guides: [],
      },
      {
        name: "Arles et la Camargue",
        near: { of: "d'Arles", lat: 43.677, lng: 4.628 },
        dog: "En laisse en ville. À Port-Saint-Louis-du-Rhône, la plage Napoléon accueille les chiens hors de la zone surveillée. Aux Saintes-Maries-de-la-Mer, la draille des Cinq Gorges traverse la Camargue à plat.",
        enjoy: "Les arènes, les flamants roses, le riz de Camargue, et le marché d'Arles le samedi.",
        write: "Les moustiquaires et l'heure où les fermer, l'eau des animaux par grosse chaleur, l'état du chemin après la pluie.",
        guides: [{ label: "Sortir avec un chien à Arles", slug: "arles" }],
      },
    ],
    dates: [
      { title: "20 février au 8 mars 2027", until: "2027-03-08", text: "Vacances d'hiver. Il gèle peu sur la côte, mais le mistral souffle fort : dites ce qu'il faut attacher sur la terrasse." },
      { title: "17 avril au 3 mai 2027", until: "2027-05-03", text: "Vacances de printemps, le meilleur moment pour marcher. Précisez si le jardin s'arrose déjà." },
      { title: "Du 1er juin au 30 septembre", text: "L'accès aux massifs dépend du risque d'incendie et se vérifie chaque veille. Prévoyez deux idées de sortie en ville ou au bord de l'eau, et conseillez de sortir le chien tôt." },
      { title: "En juillet", text: "Le Festival d'Aix et les Rencontres d'Arles remplissent les rues et les parkings. Prévenez votre gardien, et conseillez-lui un spectacle." },
    ],
    sources: [
      { label: "Ville de Marseille, parcs du 8e", url: "https://www.marseille.fr/environnement/parcs-et-jardins-du-8e-arrondissement" },
      { label: "Ville de Marseille, règlement des plages", url: "https://www.marseille.fr/index.php/mer/preservation-du-littoral/reglementation-des-plages" },
      { label: "Parc national des Calanques, réglementation", url: "https://calanques-parcnational.fr/fr/reglementations-terre-calanques-de-marseille-cassis-la-ciotat-iles-frioul" },
      { label: "Décret du 23 juillet 2026, réserve de Sainte-Victoire", url: "https://aida.ineris.fr/reglementation/decret-ndeg-2026-659-230726-redefinissant-perimetre-reglementation-reserve-naturelle" },
      { label: "My Provence, balades avec son chien", url: "https://www.myprovence.fr/ca-s-agite-dans-le-local/au-grand-air/top/bouches-du-rhone/partir-en-balade-avec-son-chien" },
      { label: "Plages.tv, Port-Saint-Louis-du-Rhône", url: "https://www.plages.tv/chiens/liste-bouches-du-rhone" },
      VACANCES,
    ],
  },
};
