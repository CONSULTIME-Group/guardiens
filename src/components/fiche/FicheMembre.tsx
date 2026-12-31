/**
 * Lot FP3 (31/12/2026, canevas « Fiche publique d'un membre », pages « Nouvelle fiche ») : la page d'une personne.
 *
 * On découvre à gauche, on agit à droite. Au téléphone, l'action vient juste sous le prénom.
 * Les photos restent petites sur la page et s'ouvrent dans un album ; chacune n'y paraît qu'une fois.
 * Une section vide est absente. Seuls des champs remplis par le membre sont montrés.
 */
import { lazy, Suspense, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronRight, PawPrint, ShieldCheck } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import FavoriteButton from "@/components/shared/FavoriteButton";
import AffinityBadge from "@/components/matching/AffinityBadge";
import { GradeEmblem, GradeInfoButton } from "@/components/keys/GradeInfo";
import FranceStampsMap from "@/components/keys/FranceStampsMap";
import type { PublicStamp } from "@/hooks/useKeysRewards";
import { NearbySitters, type NearbySitter } from "@/components/profile/sitter/SitterV2Sections";
import { trackEvent } from "@/lib/analytics";
import { getPublicExperienceLabel } from "@/lib/externalExperienceLabel";
import { capitalizeFirstName } from "@/lib/displayName";
import { formatRatingFr } from "@/lib/formatRatingFr";
import { gradeTitle, isPublicLevel } from "@/lib/keysGrades";
import { groupStamps, stampImage } from "@/lib/keysMenagerie";
import { getMemberAvatarUrl, getMemberPublicFirstName } from "@/lib/memberUtils";
import { petAgeLabel, petSpeciesLabel } from "@/lib/petLabels";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { reviewDateLabel } from "@/lib/sitterProfileFacts";
import { isHomePhoto } from "@/lib/homePhotoNames";
import { storageImageUrl, avatarImageUrl } from "@/lib/storageImage";
import type { AffinityResult } from "@/lib/affinityScore";
import type { FicheHome, HomePhoto, ReceivedApplication } from "@/lib/fiche/lecture";
import { MAP_FROM_STAMPS, MAX_DRAWN_PETS, NO_NAME, PROPOSALS, agree, albumSlides, exactDates, lowerFirst, keepVerb, nameSize, petLine, pickNow, reviewHeadline, sentenceUpper, sitHref, stampAlt, stampForReview, type ContactPlan, type Highlight, type HomePet, type Question, type TogetherRow } from "@/lib/fiche/regles";
import boite from "@/assets/aquarelles/es-arrivee-email-256.webp";
import bonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";
import chatDort from "@/assets/aquarelles/es-vide-chat-256.webp";
import chienDort from "@/assets/aquarelles/chien-couche-272.webp";
import chienMarche from "@/assets/accueil/f-marche.webp";
import chatNourri from "@/assets/accueil/f-nourrir.webp";
import fauteuil from "@/assets/accueil/f-fauteuil.webp";
import porte from "@/assets/aquarelles/univers-gardes-320.webp";
import sac from "@/assets/aquarelles/es-vide-depart-gardien-256.webp";

const FicheAlbum = lazy(() => import("@/components/fiche/FicheAlbum"));

const ART: Record<Highlight["art"], string> = { chien: chienMarche, chat: chatNourri, fauteuil, sac };
const DRAWN: Record<string, string> = { cat: chatDort, dog: chienDort };
const PRINT = "shadow-[0_6px_22px_rgba(60,45,25,.2)]";
const SOFT = "shadow-[0_2px_10px_rgba(60,45,25,.16)]";
const textLink = "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

export type FicheReview = {
  id: string; sit_id: string | null; overall_rating: number | null; comment: string | null; created_at: string;
  sit_start_date?: string | null; sit_end_date?: string | null; reviewer?: unknown;
};

export interface FicheMembreProps {
  id: string;
  firstName: string;
  city: string | null;
  lives: string;
  avatarUrl: string | null;
  heroDesktop: string;
  heroMobile: string;
  own: boolean;
  signedIn: boolean;
  plan: ContactPlan;
  signupTo: string;
  onWrite: (question: Question | null) => void;
  onAsk: (question: Question) => string | null;
  /** Ouvre la fenêtre « Écrire ». */
  onOpenWrite: () => void;
  onOpenHeroPicker: () => void;
  identityVerified: boolean;
  rating: { avg: number; count: number };
  grade: { level: number; commune: string | null } | null;
  available: boolean;
  certifications: string[];
  since: string | null;
  bio: string[];
  loves: string;
  home: FicheHome;
  homeLine: string;
  /** La personne garde, et ce qu'elle garde : « les chiens et les chats ». */
  sits: boolean;
  keeps: string;
  highlights: Highlight[];
  facts: Array<{ label: string; text: string }>;
  sitterPhotos: HomePhoto[];
  lockedPhotos: number;
  together: TogetherRow[];
  reviews: FicheReview[];
  stamps: PublicStamp[];
  experiences: Array<{ id: string; platform_name: string; summary: string; animal_types: string; city: string | null; duration: string }>;
  questions: Question[];
  around: boolean;
  nearby: NearbySitter[];
  nearbyLabel: string;
  nearbyMore: { href: string; label: string } | null;
  affinity: { result: AffinityResult; displayScore?: number } | null;
  application: ReceivedApplication | null;
  proposeSit: ReactNode;
  report: ReactNode;
}

const H2 = ({ id, children }: { id?: string; children: ReactNode }) => (
  <h2 id={id} className="scroll-mt-24 text-balance font-heading text-[27px] font-semibold leading-[1.16] text-foreground lg:text-[34px]">{children}</h2>
);

const Section = ({ id, label, paper = false, children }: { id?: string; label: string; paper?: boolean; children: ReactNode }) => (
  <section id={id} aria-label={label} className={`mt-11 scroll-mt-20 px-5 lg:mt-16 lg:bg-transparent lg:p-0 ${paper ? "bg-[hsl(var(--hero-paper))] pb-[30px] pt-[34px]" : ""}`}>{children}</section>
);

type OpenAlbum = (slideId: string) => void;

/** Le portrait est la couverture de l'album : photo entière, dans un tirage. Sans photo, une aquarelle. */
function Cover({ p, count, open }: { p: FicheMembreProps; count: number; open: OpenAlbum }) {
  const back = count > 2 && ["rotate-[5deg] translate-x-1.5", "-rotate-[5deg] -translate-x-1"].map((r) => <span key={r} aria-hidden="true" className={`absolute inset-0 bg-card ${SOFT} ${r}`} />);
  const print = `relative block -rotate-2 bg-card p-2 lg:p-3 ${PRINT}`;
  const picture = p.avatarUrl
    ? <span className={print}><img src={storageImageUrl(p.avatarUrl, { width: 640, height: 640, resize: "contain" })} alt={p.firstName} decoding="async" className="block max-h-[176px] min-h-[96px] min-w-[110px] max-w-[230px] object-cover lg:max-h-[306px] lg:min-h-[180px] lg:min-w-[190px] lg:max-w-[290px]" /></span>
    : <span className={print}><span className="grid h-[136px] w-[130px] place-items-center bg-[hsl(var(--hero-paper))] lg:h-[236px] lg:w-[214px]"><img src={porte} alt="" width={320} height={318} className="h-[90%] w-[88%] object-contain" /></span></span>;
  const chip = <span className="absolute -bottom-4 right-1 z-[1] whitespace-nowrap rounded-full bg-foreground px-3.5 py-1.5 text-[16px] font-medium leading-tight text-background lg:-bottom-3.5 lg:right-2.5">{count > 1 ? `${count} photos` : p.avatarUrl ? "Agrandir" : "1 photo"}</span>;
  if (count === 0) return <div className="relative w-fit">{picture}</div>;
  return (
    <button type="button" onClick={() => open("")} aria-label={count > 1 ? `Ouvrir les ${count} photos de ${p.firstName}` : p.avatarUrl ? `Agrandir la photo de ${p.firstName}` : `Ouvrir la photo de ${p.firstName}`} className="relative block w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4" data-fiche-portrait>
      {back}{picture}{chip}
    </button>
  );
}

function Proofs({ p }: { p: FicheMembreProps }) {
  const verified = p.experiences.length;
  const rows: Array<{ key: string; icon: ReactNode; text: ReactNode }> = [];
  if (p.identityVerified) rows.push({ key: "id", icon: <ShieldCheck className="h-[21px] w-[21px] text-primary" aria-hidden="true" />, text: "Identité vérifiée" });
  if (p.rating.count > 0 && p.rating.avg > 0) rows.push({ key: "note", icon: <span aria-hidden="true" className="w-[21px] text-center text-founder">★</span>, text: <a href="#rencontres" className="underline-offset-4 hover:underline">{formatRatingFr(p.rating.avg)} sur 5, {p.rating.count} avis</a> });
  if (p.grade && isPublicLevel(p.grade.level)) rows.push({ key: "grade", icon: <GradeEmblem level={p.grade.level} size={24} decorative />, text: <span className="inline-flex items-center">{gradeTitle(p.grade.level, p.grade.commune)}<GradeInfoButton level={p.grade.level} city={p.grade.commune} firstName={p.firstName} /></span> });
  if (p.available) rows.push({ key: "dispo", icon: <span aria-hidden="true" className="mx-1.5 h-2.5 w-2.5 rounded-full bg-primary" />, text: "Disponible pour garder" });
  if (verified > 0) rows.push({ key: "exp", icon: <ShieldCheck className="h-[21px] w-[21px] text-primary" aria-hidden="true" />, text: <a href="#rencontres" className="underline-offset-4 hover:underline">{verified} expérience{verified > 1 ? "s" : ""} vérifiée{verified > 1 ? "s" : ""}</a> });
  if (p.certifications.length > 0) rows.push({ key: "cert", icon: null, text: p.certifications.join(", ") });
  if (rows.length === 0 && p.since) rows.push({ key: "since", icon: null, text: `Membre depuis ${p.since}` });
  if (rows.length === 0) return null;
  return <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 lg:justify-start lg:gap-x-6 lg:text-[17px] text-[16px]" aria-label="Ce qui est vérifié">{rows.map((r) => <li key={r.key} className="flex items-center gap-2">{r.icon}<span className={r.icon ? "" : "text-muted-foreground"}>{r.text}</span></li>)}</ul>;
}

const writeLabel = (p: FicheMembreProps) => (p.firstName.length <= 12 ? `Écrire à ${p.firstName}` : agree(p.firstName, "Lui écrire"));
/** La personne reçoit un message prêt : par la messagerie, ou après l'inscription pour un visiteur. */
const canPropose = (p: FicheMembreProps) => p.around && p.questions.length > 0 && p.plan.kind !== "own";

function Act({ p, q, className, children }: { p: FicheMembreProps; q: Question; className: string; children: ReactNode }) {
  const to = p.onAsk(q);
  return to ? <Link to={to} className={className}>{children}</Link> : <button type="button" className={className} onClick={() => p.onWrite(q)}>{children}</button>;
}

/** Une seule carte pour agir : la candidature reçue, la garde en ligne, la sortie, ou le premier message. */
function Agir({ p }: { p: FicheMembreProps }) {
  const kind = pickNow({ application: !!p.application, sit: !!p.home.sit, outing: !!p.home.outing });
  const sit = kind === "sit" ? p.home.sit : null;
  const outing = kind === "outing" ? p.home.outing : null;
  if (p.own && !sit && !outing) return null;
  const propose = canPropose(p);
  const entrust = !kind && propose && p.sits && (p.plan.kind === "signup" || p.plan.kind === "sitter");
  let over = "", title = "", text = "";
  let main: ReactNode = null;
  if (kind === "application" && p.application) {
    const dates = exactDates(p.application.start, p.application.end);
    over = "Sa candidature"; title = `Pour votre maison${dates ? `, ${dates}` : ""}`;
    main = <Button asChild size="lg"><Link to={`/candidatures/${p.application.id}`}>Répondre à {p.firstName}</Link></Button>;
  } else if (sit) {
    over = agree(p.firstName, "Sa maison à garder"); title = sit.title || `La maison de ${p.firstName}`;
    text = (sit.by_period ? publicSitPeriod(sit.start_date, sit.end_date) : exactDates(sit.start_date, sit.end_date)) ?? "";
    main = <Button asChild size="lg"><Link to={sitHref(sit)}>{agree(p.firstName, "Voir sa garde")}</Link></Button>;
  } else if (outing) {
    over = "Sa prochaine sortie"; title = outing.title;
    text = new Date(outing.starts_at).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
    main = <Button asChild size="lg"><Link to={`/sorties/${outing.slug}`}>Voir la sortie</Link></Button>;
  } else {
    title = entrust ? "Vous partez bientôt\u00a0?" : "Faites connaissance";
    text = !entrust ? "" : p.keeps ? `${sentenceUpper(p.firstName)} ${keepVerb(p.firstName)} ${p.keeps}.` : `Proposez à ${p.firstName} de garder chez vous.`;
    const to = entrust ? p.onAsk(PROPOSALS.confier) : p.plan.kind === "signup" ? p.signupTo : null;
    const name = entrust ? agree(p.firstName, PROPOSALS.confier.title) : writeLabel(p);
    main = to
      ? <Button asChild size="lg"><Link to={to}>{name}</Link></Button>
      : <Button type="button" size="lg" onClick={() => p.onWrite(entrust ? PROPOSALS.confier : null)}>{name}</Button>;
  }
  const row = "flex min-h-[50px] w-full items-center justify-between gap-3 border-t border-border text-left text-[17px] text-foreground hover:text-primary";
  const chevron = <ChevronRight className="h-[18px] w-[18px] shrink-0 text-primary" aria-hidden="true" />;
  const more = p.together.filter((r) => r.key !== "maison" && !(entrust && r.key === "confier"));
  return (
    <div className="rounded-[10px] bg-card px-[22px] pb-4 pt-5 shadow-[0_10px_34px_rgba(60,45,25,.16)] lg:px-7 lg:pb-3 lg:pt-7" data-fiche-now={kind ?? "message"} id="en-ce-moment">
      {over && <p className="mb-1.5 text-[16px] font-semibold text-secondary">{over}</p>}
      <h2 className="text-balance break-words font-heading text-[23px] font-semibold leading-[1.2] lg:text-[25px]">{title}</h2>
      {text && <p className={`mt-2 text-[17px] first-letter:uppercase ${entrust ? "text-muted-foreground" : ""}`}>{text}</p>}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <div data-hero-cta>{main}</div>
        {!p.own && <FavoriteButton targetType="sitter" targetId={p.id} size="md" />}
      </div>
      {p.application && p.application.others > 0 && <Link to={`/sits/${p.application.sitId}`} className={textLink}>Voir {p.application.others > 1 ? `les ${p.application.others} autres candidatures` : "l'autre candidature"}</Link>}
      {sit && p.home.sitCount > 1 && <p className="mt-1.5 text-[16px] text-muted-foreground">{p.home.sitCount - 1 === 1 ? "Une autre annonce est en ligne." : `${p.home.sitCount - 1} autres annonces sont en ligne.`}</p>}
      {p.proposeSit}
      {propose && !p.application && (
        <ul className="mt-2 hidden lg:block" id="avec-ordinateur">
          <li><button type="button" className={row} onClick={p.onOpenWrite}>{agree(p.firstName, "Lui poser une question")}{chevron}</button></li>
          {more.map((r) => { const q = PROPOSALS[r.key as Exclude<typeof r.key, "maison">]; return <li key={r.key}><Act p={p} q={q} className={row}>{agree(p.firstName, q.title)}{chevron}</Act></li>; })}
        </ul>
      )}
      {!p.around && !p.own && !sit && <p className="mt-2 text-[16px] text-muted-foreground">La dernière visite de {p.firstName} date de plus de deux mois. Votre message l'attendra dans sa messagerie.</p>}
    </div>
  );
}

function VousEt({ p }: { p: FicheMembreProps }) {
  if (!p.affinity) return null;
  const reasons = p.affinity.result.matched.slice(0, 3);
  return (
    <Section label={`Vous et ${p.firstName}`} id="affinite">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <H2>Vous et {p.firstName}</H2>
        <AffinityBadge result={p.affinity.result} displayScore={p.affinity.displayScore} trackingContext="public_profile_fiche" trackingId={p.id} />
      </div>
      {reasons.length > 0 && <ul className="mt-3 grid gap-2">{reasons.map((r) => <li key={r} className="flex gap-3"><span aria-hidden="true" className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{r}</li>)}</ul>}
    </Section>
  );
}

const petWords = (a: HomePet) => petLine(a, petSpeciesLabel(a.species), petAgeLabel(a.age));

function Chez({ p, open }: { p: FicheMembreProps; open: OpenAlbum }) {
  const { pets } = p.home;
  const house = p.home.photos.filter(isHomePhoto);
  const photos = house.length > 0 ? house : p.home.photos;
  if (pets.length === 0 && photos.length === 0) return null;
  const undrawn = pets.filter((a) => !a.photo_url).length > MAX_DRAWN_PETS;
  const shown = pets.filter((a) => a.photo_url || !undrawn);
  const listed = undrawn ? pets.filter((a) => !a.photo_url) : [];
  const tiles = shown.length + (photos.length > 0 ? 1 : 0);
  const three = tiles === 3 || tiles > 4;
  const size = `block rounded-full ${three ? "h-24 w-24" : "h-[118px] w-[118px]"} lg:aspect-square lg:h-auto lg:w-full lg:max-w-[136px]`;
  const cell = "flex min-w-0 flex-col items-center text-center";
  const nameCls = "mt-3 block max-w-full break-words font-heading text-[19px] font-semibold leading-[1.2] lg:text-[20px]";
  return (
    <Section id="chez" label={`Chez ${p.firstName}`}>
      <H2>Chez {p.firstName}</H2>
      {p.homeLine && <p className="mt-1.5 text-muted-foreground lg:text-[18px]">{p.homeLine}</p>}
      {tiles > 0 && (
        <ul className={`mt-[22px] grid gap-x-3 gap-y-[26px] lg:mt-[26px] lg:gap-6 ${three ? "grid-cols-3" : "grid-cols-2"} ${tiles < 4 ? "lg:max-w-[520px] lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {shown.map((a) => {
            const name = a.name || petSpeciesLabel(a.species) || "Un animal";
            const drawn = DRAWN[a.species ?? ""];
            const text = <><span className={nameCls}>{name}</span>{petWords(a) && <span className="mt-[3px] block text-balance text-[16px] leading-[1.3] text-muted-foreground">{petWords(a)}</span>}</>;
            return (
              <li key={a.id}>
                {a.photo_url
                  ? <button type="button" onClick={() => open(`animal-${a.id}`)} className={`${cell} w-full`}><img src={storageImageUrl(a.photo_url, { width: 300, height: 300 })} alt="" loading="lazy" width={300} height={300} className={`${size} object-cover`} />{text}</button>
                  : <div className={cell}><span className={`${size} grid place-items-center overflow-hidden bg-[hsl(var(--hero-paper))]`}>{drawn
                    ? <img src={drawn} alt="" loading="lazy" width={256} height={256} className={a.species === "dog" ? "h-full w-full illustration-blend object-cover" : "h-[74%] w-[82%] object-contain"} />
                    : <PawPrint className="h-9 w-9 text-secondary" aria-hidden="true" />}</span>{text}</div>}
              </li>
            );
          })}
          {photos.length > 0 && (
            <li>
              <button type="button" onClick={() => open(`maison-${photos[0].id}`)} className={`${cell} w-full`}>
                <span aria-hidden="true" className={`relative block ${three ? "h-24 w-24" : "h-[118px] w-[118px]"} lg:aspect-square lg:h-auto lg:w-full lg:max-w-[136px]`}>
                  {photos.slice(0, 3).reverse().map((f, i, l) => <img key={f.id} src={storageImageUrl(f.photo_url, { width: 260, height: 260 })} alt="" loading="lazy" width={260} height={260} className={`absolute left-[7%] top-[3%] h-[88%] w-[86%] bg-card object-cover p-1.5 ${SOFT} ${["", "-rotate-[7deg]", "rotate-[9deg]"][l.length - 1 - i]}`} />)}
                </span>
                <span className={nameCls}>{agree(p.firstName, house.length > 0 ? "Sa maison" : photos.length > 1 ? "Ses photos" : "Sa photo")}</span>
                <span className="mt-[3px] block text-[16px] font-medium text-primary underline underline-offset-4">{photos.length > 1 ? `${photos.length} photos` : house.length > 0 ? "1 photo" : "Agrandir"}</span>
              </button>
            </li>
          )}
        </ul>
      )}
      {listed.length > 0 && <ul className="mt-5 grid gap-1 lg:grid-cols-2">{listed.map((a) => <li key={a.id}><strong className="font-semibold">{a.name || petSpeciesLabel(a.species)}</strong>{petWords(a) ? `, ${a.name ? lowerFirst(petWords(a)) : petWords(a)}` : ""}</li>)}</ul>}
    </Section>
  );
}

function Garde({ p, open }: { p: FicheMembreProps; open: OpenAlbum }) {
  if (p.highlights.length === 0 && p.facts.length === 0 && p.sitterPhotos.length === 0 && p.lockedPhotos === 0) return null;
  const rows = p.since ? [...p.facts, { label: "Membre depuis", text: p.since }] : p.facts;
  const list = <dl className="mt-3 grid gap-x-8 gap-y-3 lg:grid-cols-2">{rows.map((f) => <div key={f.label}><dt className="text-[16px] text-muted-foreground">{f.label}</dt><dd className="font-medium leading-snug">{f.text}</dd></div>)}</dl>;
  return (
    <Section id="sa-facon-de-garder" label={`Quand ${p.firstName} ${keepVerb(p.firstName)}`} paper>
      <H2>Quand {p.firstName} {keepVerb(p.firstName)}</H2>
      {p.highlights.length > 0 && (
        <ul className="mt-[18px] grid gap-5 lg:mt-[22px] lg:grid-cols-3 lg:gap-8">
          {p.highlights.map((h) => (
            <li key={h.key} className="flex items-center gap-[18px] lg:block">
              <img src={ART[h.art]} alt="" loading="lazy" className="h-[84px] w-[92px] shrink-0 object-contain lg:h-[118px] lg:w-[128px] lg:object-left-bottom" />
              <div className="min-w-0 lg:mt-3.5">
                <h3 className="text-balance font-heading text-[20px] font-semibold leading-[1.22] lg:text-[21px]">{h.title}</h3>
                {h.text && <p className="mt-1 text-[16px] leading-[1.4] text-muted-foreground">{h.text}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {(p.sitterPhotos.length > 0 || p.lockedPhotos > 0) && (
        <button type="button" onClick={() => open(p.sitterPhotos.length > 0 ? `photo-${p.sitterPhotos[0].id}` : "reserve")} className={`${textLink} mt-4`}>
          {agree(p.firstName, (p.sitterPhotos.length || p.lockedPhotos) > 1 ? `Voir ses ${p.sitterPhotos.length || p.lockedPhotos} photos` : "Voir sa photo")}
        </button>
      )}
      {p.highlights.length === 0 ? list : p.facts.length > 0 && (
        <details className="group mt-4">
          <summary className={`${textLink} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Tous les détails pratiques</summary>
          {list}
        </details>
      )}
    </Section>
  );
}

/** Un avis : la phrase qui recommande en grand, le reste au toucher. Sans elle, le début de l'avis. */
function Avis({ r, stamp, first }: { r: FicheReview; stamp: PublicStamp | null; first: boolean }) {
  const [open, setOpen] = useState(false);
  const author = capitalizeFirstName(getMemberPublicFirstName(r.reviewer as never, "Membre"));
  const avatar = getMemberAvatarUrl(r.reviewer as never);
  const stars = Math.min(5, Math.max(0, Number(r.overall_rating) || 0));
  const comment = r.comment?.trim() ?? "";
  const headline = reviewHeadline(comment, stars);
  const more = headline ? comment.length > headline.length : comment.length > 200;
  return (
    <article className="flex items-start gap-3 lg:gap-8">
      <div className="min-w-0 flex-1">
        {stars > 0 && <p role="img" aria-label={`${stars} sur 5`} className="text-[20px] leading-none tracking-[3px] text-founder">{"★".repeat(stars)}</p>}
        {headline && !open && <blockquote className={`mt-2.5 text-balance font-heading font-semibold leading-[1.18] ${first ? "text-[28px] lg:text-[38px]" : "text-[24px] lg:text-[28px]"}`}>« {headline} »</blockquote>}
        {comment && (!headline || open) && <blockquote className={`mt-2.5 whitespace-pre-line break-words font-heading text-[19px] font-medium leading-[1.55] lg:text-[22px] ${more && !open ? "line-clamp-4" : ""}`}>« {comment} »</blockquote>}
        <div className="mt-4 flex items-center gap-3 leading-[1.35]">
          {avatar && <img src={avatarImageUrl(avatar, 96)} alt="" loading="lazy" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />}
          <p><span className="block font-semibold">{author}</span><span className="text-[16px] text-muted-foreground">{r.sit_id ? "Une garde" : "Un coup de main"}{stamp ? ` à ${stamp.commune}` : ""}. {reviewDateLabel(r.sit_start_date ?? null, r.sit_end_date ?? null, r.created_at)}</span></p>
        </div>
        {more && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={textLink}>{open ? "Réduire" : "Lire tout l'avis"}</button>}
      </div>
      {stamp && stampImage(stamp.region) && <img src={stampImage(stamp.region)!} alt={stampAlt(stamp.region)} loading="lazy" width={400} height={400} className="h-[84px] w-[84px] shrink-0 rotate-6 object-contain lg:h-[150px] lg:w-[150px]" />}
    </article>
  );
}

function Rencontres({ p }: { p: FicheMembreProps }) {
  const [all, setAll] = useState(false);
  const sitReviews = p.reviews.filter((r) => r.sit_id).length;
  const shown = all ? p.reviews : p.reviews.slice(0, 3);
  if (p.reviews.length === 0 && p.stamps.length === 0 && p.experiences.length === 0) return null;
  const used = new Set<string>();
  const cards = shown.map((r) => {
    const stamp = r.sit_id ? stampForReview(p.stamps, null, sitReviews) : null;
    if (stamp) used.add(stamp.commune);
    return { r, stamp };
  });
  const left = groupStamps(p.stamps.filter((s) => !used.has(s.commune)));
  return (
    <Section id="rencontres" label={agree(p.firstName, "Ses rencontres")}>
      <span id="avis" aria-hidden="true" /><span id="confiance" aria-hidden="true" />
      <h2 className={cards.length > 0 ? "sr-only" : "font-heading text-[27px] font-semibold leading-[1.16] lg:text-[34px]"}>{agree(p.firstName, "Ses rencontres")}</h2>
      <div className="grid gap-10">{cards.map(({ r, stamp }, i) => <Avis key={r.id} r={r} stamp={stamp} first={i === 0} />)}</div>
      {p.reviews.length > 3 && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`${textLink} mt-3`}>{all ? "Voir moins" : `Voir les ${p.reviews.length - 3} autres avis`}</button>}
      {p.experiences.length > 0 && (
        <div className="mt-6">
          <h3 className="font-heading text-[21px] font-semibold">{agree(p.firstName, "Ses gardes vérifiées avant Guardiens")}</h3>
          <ul className="mt-2 divide-y divide-border">
            {p.experiences.map((e) => (
              <li key={e.id} className="py-3">
                <p className="font-medium">{sentenceUpper([getPublicExperienceLabel(e.platform_name), e.city, e.duration].map((v) => v?.trim()).filter(Boolean).join(", "))}</p>
                {e.summary && <p className="mt-0.5 whitespace-pre-line text-muted-foreground">{e.summary}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {left.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-4" aria-label={agree(p.firstName, "Ses timbres")}>
          {left.map((g) => <li key={g.region} className="flex items-center gap-2.5">{stampImage(g.region) && <img src={stampImage(g.region)!} alt={stampAlt(g.region)} loading="lazy" width={400} height={400} className="h-16 w-16 object-contain" />}<span>{g.communes.join(", ")}</span></li>)}
        </ul>
      )}
      {p.stamps.length >= MAP_FROM_STAMPS && <div className="mt-5"><FranceStampsMap stamps={p.stamps} size={260} /></div>}
    </Section>
  );
}

/** Au-delà d'une dizaine de lignes, la suite s'ouvre au toucher. Le texte entier reste dans la page. */
const LONG_WORDS = 460;
function Words({ texts }: { texts: string[] }) {
  const long = texts.join("").length > LONG_WORDS;
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={`relative space-y-3.5 font-heading text-[21px] font-medium leading-[1.52] lg:text-[26px] ${long && !open ? "max-h-[340px] overflow-hidden" : ""}`}>
        {texts.map((t, i) => <p key={i} className="whitespace-pre-line break-words">{t}</p>)}
        {long && !open && <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent" />}
      </div>
      {long && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`${textLink} mt-1`}>{open ? "Réduire" : "Lire la suite"}</button>}
    </>
  );
}

/** Sur sa propre page : ce qui manque se dit là où les autres le liraient. */
function OwnInvites({ p }: { p: FicheMembreProps }) {
  if (!p.own) return null;
  const missing = [
    !p.avatarUrl && "Votre photo, pour que l'on vous reconnaisse",
    p.bio.length === 0 && "Quelques mots sur vous, comme vous les diriez",
    p.loves === "" && "Ce que vous aimez faire",
    p.home.pets.length === 0 && p.home.photos.length === 0 && p.sitterPhotos.length === 0 && p.lockedPhotos === 0 && "Une photo de votre maison ou de vos animaux",
  ].filter((v): v is string => !!v);
  return (
    <div className="rounded-[10px] border-[1.5px] border-dashed border-secondary/50 bg-card px-5 py-4" data-fiche-own>
      <p className="font-semibold">Votre page, comme les autres la voient</p>
      {missing.length > 0 && <ul className="mt-1.5 grid gap-1 text-muted-foreground">{missing.map((m) => <li key={m}>{m}</li>)}</ul>}
      <div className="mt-2 flex flex-wrap gap-x-5">
        <Link to="/profile" className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{missing.length > 0 ? "Compléter ma page" : "Modifier ma page"}</Link>
        <button type="button" onClick={p.onOpenHeroPicker} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">Changer l'illustration</button>
      </div>
    </div>
  );
}

/** Rien d'écrit, aucune photo : la page commence par les questions. */
function Vierge({ p }: { p: FicheMembreProps }) {
  if (!canPropose(p)) return null;
  const cls = "flex min-h-[60px] w-full items-center justify-between gap-3 border-t border-border py-2.5 text-left text-[17px] leading-snug text-foreground hover:text-primary lg:text-[19px]";
  return (
    <Section label="Faire connaissance">
      <div className="flex items-center gap-4 lg:gap-7"><img src={boite} alt="" width={256} height={241} className="h-[94px] w-[100px] shrink-0 object-contain lg:h-[141px] lg:w-[150px]" /><H2>Faites connaissance avec {p.firstName}</H2></div>
      <ul className="mt-[18px]">{p.questions.map((q) => <li key={q.key}><Act p={p} q={q} className={cls}><span>{q.label.replace(" ?", "\u00a0?")}</span><ChevronRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /></Act></li>)}</ul>
    </Section>
  );
}

export default function FicheMembre(p: FicheMembreProps) {
  const [at, setAt] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const slides = useMemo(() => albumSlides({
    firstName: p.firstName, avatarUrl: p.avatarUrl, homePhotos: p.home.photos, sitterPhotos: p.sitterPhotos, lockedPhotos: p.lockedPhotos,
    pets: p.home.pets.map((a) => ({ ...a, line: petWords(a), label: a.name || petSpeciesLabel(a.species) || "Un animal du foyer" })),
  }), [p.firstName, p.avatarUrl, p.home, p.sitterPhotos, p.lockedPhotos]);
  const visible = slides.filter((s) => s.url).length;
  const open: OpenAlbum = (slideId) => {
    const i = Math.max(0, slides.findIndex((s) => s.id === slideId));
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setTouched(true);
    setAt(i);
    void trackEvent("fiche_album_opened", { source: "public_profile", metadata: { profile: p.id, from: slides[i]?.group ?? null, photos: visible } });
  };
  const words = p.bio.length > 0 || p.loves !== "";
  const blank = !words && p.reviews.length === 0 && p.home.pets.length === 0 && p.home.photos.length === 0 && p.highlights.length === 0 && !p.home.sit;
  const title = p.firstName === NO_NAME ? "Un membre de Guardiens" : p.firstName;
  const nearby = !p.own && (p.nearby.length > 0 || p.nearbyMore)
    ? <div className="mt-11 px-5 lg:mt-16 lg:px-0"><NearbySitters areaLabel={p.nearbyLabel} sitters={p.nearby} moreLink={p.nearbyMore} /></div>
    : null;
  const act = <><OwnInvites p={p} />{p.own ? <div className="mt-4 empty:hidden"><Agir p={p} /></div> : <Agir p={p} />}</>;
  return (
    <article className="overflow-x-clip bg-background pb-9 font-body text-[17px] leading-normal text-foreground" data-fiche-membre>
      <div className="relative bg-[hsl(var(--hero-paper))] lg:h-[400px] lg:overflow-hidden" aria-hidden="true">
        <img src={p.heroMobile} alt="" width={768} height={272} decoding="async" className="fiche-hero-art-mobile mx-auto block h-[196px] w-full max-w-[640px] object-cover sm:h-[227px] lg:hidden" />
        <img src={p.heroDesktop} alt="" width={1536} height={544} decoding="async" className="fiche-hero-art absolute bottom-[58px] left-[calc(50%-40px)] hidden h-auto w-[860px] max-w-none lg:block" />
      </div>
      <div className="lg:mx-auto lg:grid lg:max-w-[1148px] lg:grid-cols-[minmax(0,1fr)_356px] lg:items-start lg:gap-x-[76px] lg:px-6">
        <header className="relative -mt-px bg-[hsl(var(--hero-paper))] px-4 pb-[104px] pt-px text-center lg:-mt-[236px] lg:flex lg:items-start lg:gap-11 lg:bg-transparent lg:p-0 lg:text-left">
          <div className="-mt-[62px] flex min-h-[196px] items-end justify-center lg:mt-0 lg:block lg:min-h-[330px] lg:shrink-0">
            <Cover p={p} count={visible} open={open} />
          </div>
          <div className="min-w-0 pt-8 lg:flex-1 lg:pt-0">
            <h1 className={`break-words font-heading font-semibold leading-[1.04] lg:flex lg:min-h-[204px] lg:flex-col lg:justify-end lg:leading-none ${title.length > 13 ? "text-[34px]" : "text-[46px]"} ${nameSize(title)}`}>{title}</h1>
            {p.lives && <p className="mx-auto mt-2 max-w-[330px] text-balance text-[18px] leading-[1.4] lg:mx-0 lg:mt-12 lg:max-w-none lg:text-[20px]">{p.lives}</p>}
            <Proofs p={p} />
          </div>
        </header>
        <aside className="relative -mt-20 px-5 lg:sticky lg:top-[calc(var(--public-header-h,0px)+24px)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mt-[58px] lg:px-0">{act}</aside>
        <div className="min-w-0 lg:col-start-1">
          {p.application?.message && (
            <Section label="Son message">
              <H2>Son message pour votre maison</H2>
              <blockquote className="mt-3.5 whitespace-pre-line break-words font-heading text-[19px] leading-[1.55] lg:text-[22px]">« {p.application.message} »</blockquote>
            </Section>
          )}
          <VousEt p={p} />
          {p.reviews.length > 0 && <Rencontres p={p} />}
          {words && (
            <Section label={`${sentenceUpper(p.firstName)}, en quelques mots`} id="mots">
              <h2 className="sr-only">{sentenceUpper(p.firstName)}, en quelques mots</h2>
              {p.bio.length > 0 && <Words texts={p.bio} />}
              {p.loves && <p className="mt-[18px] text-muted-foreground lg:text-[18px]">{p.loves}</p>}
            </Section>
          )}
          <Chez p={p} open={open} />
          <Garde p={p} open={open} />
          {p.reviews.length === 0 && <Rencontres p={p} />}
          {blank && <Vierge p={p} />}
          <span id="avec" aria-hidden="true" /><span id="ecrire" aria-hidden="true" />
          {nearby}
          {p.report && <div className="mt-6 px-5 lg:px-0">{p.report}</div>}
        </div>
      </div>
      {touched && <Suspense fallback={null}><FicheAlbum firstName={p.firstName} slides={slides} at={at} onAt={setAt} signupTo={p.signupTo} opener={opener} /></Suspense>}
    </article>
  );
}

/** Le visiteur découvre une page vivante : il est invité à ouvrir la sienne. */
export const YourPage = ({ to }: { to: string }) => (
  <section className="bg-[hsl(var(--hero-paper))]" aria-label="Votre page">
    <div className="mx-auto max-w-[1200px] flex items-center gap-4 px-5 py-6 lg:items-center lg:gap-12 lg:px-6 lg:py-[34px] lg:text-left">
      <img src={bonjour} alt="" loading="lazy" width={360} height={360} className="h-[112px] w-[104px] shrink-0 object-contain lg:mx-10 lg:h-[230px] lg:w-[230px]" />
      <div>
        <H2>Et votre page, elle raconterait quoi&nbsp;?</H2>
        <p className="mb-3 mt-2 hidden text-[17px] text-muted-foreground lg:block">Votre maison, vos animaux, ce que vous aimez&nbsp;: ouvrez la vôtre, c'est gratuit.</p>
        <Link to={to} className={`${textLink} lg:hidden`}>Créer la mienne, c'est gratuit</Link>
        <Button asChild size="lg" className="hidden lg:inline-flex"><Link to={to}>Créer ma page</Link></Button>
      </div>
    </div>
  </section>
);
