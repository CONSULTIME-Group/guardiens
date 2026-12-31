/**
 * Lot FP2 (30/12/2026, canevas « Fiche publique d'un membre, avant et après ») : la page d'une personne.
 *
 * Une seule page, sans onglets : qui est-ce, ce qui se passe en ce moment, ses mots, chez elle,
 * sa façon de garder, ce que l'on peut vivre avec elle, ses rencontres, la première question.
 * Une section vide est absente. Seuls des champs remplis par le membre sont montrés.
 */
import { useRef, useState, type ReactNode } from "react";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import FavoriteButton from "@/components/shared/FavoriteButton";
import AffinityBadge from "@/components/matching/AffinityBadge";
import { GradeEmblem, GradeInfoButton } from "@/components/keys/GradeInfo";
import FranceStampsMap from "@/components/keys/FranceStampsMap";
import type { PublicStamp } from "@/hooks/useKeysRewards";
import { NearbySitters, type NearbySitter } from "@/components/profile/sitter/SitterV2Sections";
import { getPublicExperienceLabel } from "@/lib/externalExperienceLabel";
import { capitalizeFirstName } from "@/lib/displayName";
import { formatRatingFr } from "@/lib/formatRatingFr";
import { gradeTitle, isPublicLevel } from "@/lib/keysGrades";
import { groupStamps, stampImage } from "@/lib/keysMenagerie";
import { getMemberAvatarUrl, getMemberPublicFirstName } from "@/lib/memberUtils";
import { petAgeLabel, petSpeciesLabel } from "@/lib/petLabels";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { reviewDateLabel } from "@/lib/sitterProfileFacts";
import { storageImageUrl, avatarImageUrl } from "@/lib/storageImage";
import type { AffinityResult } from "@/lib/affinityScore";
import type { FicheHome, HomePhoto, ReceivedApplication } from "@/lib/fiche/lecture";
import { MAP_FROM_STAMPS, NO_NAME, exactDates, isLongName, petLine, pickNow, sentenceUpper, sitHref, stampAlt, stampForReview, type ContactPlan, type Question, type TogetherKey, type TogetherRow } from "@/lib/fiche/regles";
import banc from "@/assets/aquarelles/arrivee-banc-360.webp";
import bonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";
import chat from "@/assets/accueil/f-nourrir.webp";
import confier from "@/assets/aquarelles/final-arrivee-240.webp";
import jardin from "@/assets/accueil/f-jardinier.webp";
import jeux from "@/assets/accueil/f-jeux.webp";

const TOGETHER_ART: Record<TogetherKey, string> = { maison: chat, confier, aide: jardin, moment: jeux };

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
  onOpenPhoto: () => void;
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
  facts: Array<{ label: string; text: string }>;
  sitterPhotos: HomePhoto[];
  lockedPhotos: number;
  together: TogetherRow[];
  reviews: FicheReview[];
  stamps: PublicStamp[];
  experiences: Array<{ id: string; platform_name: string; summary: string; animal_types: string; city: string | null; duration: string }>;
  completedSits: number;
  questions: Question[];
  chosenQuestion: string | null;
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
  <h2 id={id} className="scroll-mt-24 text-balance font-heading text-[28px] font-semibold leading-[1.18] text-foreground lg:text-[34px]">{children}</h2>
);

const Section = ({ id, label, paper = false, children }: { id?: string; label: string; paper?: boolean; children: ReactNode }) => (
  <section id={id} aria-label={label} className={`scroll-mt-20 px-5 lg:mt-[60px] lg:bg-transparent lg:p-0 ${paper ? "mt-10 bg-[hsl(var(--hero-paper))] py-[38px]" : "mt-11"}`}>{children}</section>
);

/** Photo au cadrage d'origine : l'image entière, dans un tirage. Paysage : elle prend la largeur au téléphone. */
function Portrait({ p, wide, onRatio }: { p: FicheMembreProps; wide: boolean; onRatio: (landscape: boolean) => void }) {
  const frame = `block shrink-0 -rotate-[1.5deg] bg-card p-2 pb-3.5 shadow-[0_2px_10px_rgba(60,45,25,.16)] ${wide ? "w-full max-w-[350px]" : "w-[134px]"} lg:w-[300px]`;
  if (!p.avatarUrl) {
    return <div className={frame}><div className="grid h-[140px] place-items-center bg-[hsl(var(--hero-paper))] lg:h-[270px]"><img src={banc} alt="" width={360} height={360} className="h-[92%] w-[88%] object-contain" /></div></div>;
  }
  return (
    <button type="button" onClick={p.onOpenPhoto} aria-label={`Agrandir la photo de ${p.firstName}`} className={frame} data-fiche-portrait>
      <img
        ref={(el) => { if (el?.complete && el.naturalWidth) onRatio(el.naturalWidth > el.naturalHeight * 1.15); }}
        onLoad={(e) => onRatio(e.currentTarget.naturalWidth > e.currentTarget.naturalHeight * 1.15)}
        src={storageImageUrl(p.avatarUrl, { width: 640, height: 800, resize: "contain" })}
        alt={p.firstName}
        className="block h-auto max-h-[420px] min-h-[82px] w-full object-cover"
      />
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
  if (rows.length === 0 && p.since) rows.push({ key: "since", icon: null, text: `Depuis ${p.since}` });
  if (rows.length === 0) return null;
  return <ul className="mt-2.5 grid gap-[5px] text-[16px] lg:mt-3.5" aria-label="Ce qui est vérifié">{rows.map((r) => <li key={r.key} className="flex items-center gap-2">{r.icon}<span className={r.icon ? "" : "text-muted-foreground"}>{r.text}</span></li>)}</ul>;
}

const writeLabel = (p: FicheMembreProps) => (p.firstName.length <= 12 ? `Écrire à ${p.firstName}` : "Lui écrire");

function WriteButton({ p, className = "" }: { p: FicheMembreProps; className?: string }) {
  if (p.plan.kind === "own") return null;
  if (p.application) return <Button asChild size="lg" className={className}><Link to={`/candidatures/${p.application.id}`}>Répondre à {p.firstName}</Link></Button>;
  if (p.plan.kind === "sit" && p.home.sit) return <Button asChild size="lg" className={className}><Link to={sitHref(p.home.sit)}>Voir son annonce</Link></Button>;
  if (p.plan.kind === "signup") return <Button asChild size="lg" className={className}><Link to={p.signupTo}>{writeLabel(p)}</Link></Button>;
  return <Button type="button" size="lg" className={className} onClick={() => p.onWrite(null)}>{writeLabel(p)}</Button>;
}

function Now({ p }: { p: FicheMembreProps }) {
  const kind = pickNow({ application: !!p.application, sit: !!p.home.sit, outing: !!p.home.outing });
  if (!kind) return null;
  if (kind === "application" && p.application) {
    const dates = exactDates(p.application.start, p.application.end);
    return (
      <Section label="Sa candidature" id="en-ce-moment">
        <p className="text-[16px] font-semibold text-secondary">Sa candidature</p>
        <H2>Pour votre maison{dates ? `, ${dates}` : ""}</H2>
        {p.application.message && <blockquote className="mt-4 whitespace-pre-line font-heading text-[19px] leading-[1.55]">« {p.application.message} »</blockquote>}
        <div className="mt-3.5"><WriteButton p={p} /></div>
        {p.application.others > 0 && <Link to={`/sits/${p.application.sitId}`} className="mt-2 inline-flex min-h-11 items-center text-[16px] text-primary underline underline-offset-4">Voir {p.application.others > 1 ? `les ${p.application.others} autres candidatures` : "l'autre candidature"}</Link>}
      </Section>
    );
  }
  const sit = kind === "sit" ? p.home.sit : null;
  const outing = kind === "outing" ? p.home.outing : null;
  const pet = p.home.pets.find((a) => a.photo_url);
  const image = sit ? pet?.photo_url ?? sit.cover_photo_url ?? p.home.photos[0]?.photo_url ?? null : null;
  const when = sit
    ? sit.by_period ? publicSitPeriod(sit.start_date, sit.end_date) : exactDates(sit.start_date, sit.end_date)
    : outing ? new Date(outing.starts_at).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }) : null;
  const href = sit ? sitHref(sit) : `/sorties/${outing!.slug}`;
  return (
    <section id="en-ce-moment" aria-label="En ce moment" className="mx-5 mt-8 overflow-hidden rounded-md bg-card shadow-[0_2px_14px_rgba(60,45,25,.12)] lg:mx-0 lg:mt-9 lg:grid lg:grid-cols-[340px_minmax(0,1fr)]" data-fiche-now={kind}>
      {image
        ? <img src={storageImageUrl(image, { width: 700, height: 540 })} alt={sit && pet?.photo_url && pet.name ? `${pet.name}, chez ${p.firstName}` : sit ? `Chez ${p.firstName}` : ""} width={700} height={540} className="block h-[214px] w-full object-cover lg:h-full lg:min-h-[264px]" />
        : <div className="grid place-items-center bg-[hsl(var(--hero-paper))]"><img src={outing ? jeux : chat} alt="" className="h-[190px] object-contain" /></div>}
      <div className="px-5 pb-4 pt-[18px] lg:px-8 lg:pt-[26px]">
        <p className="text-[16px] font-semibold text-secondary">{sit ? "Sa maison à garder" : "Sa prochaine sortie"}</p>
        <h2 className="mt-1 text-balance font-heading text-[22px] font-semibold leading-[1.18] lg:text-[24px]">{sit ? sit.title || `La maison de ${p.firstName}` : outing!.title}</h2>
        {when && <p className="mb-2.5 mt-1.5 first-letter:uppercase lg:text-[18px]">{when}</p>}
        <Button asChild size="lg"><Link to={href}>{sit ? (sit.by_period || p.own ? "Voir sa garde" : `Me proposer à ${p.firstName}`) : "Voir la sortie"}</Link></Button>
        {sit && p.home.sitCount > 1 && <p className="mt-2 text-[15px] text-muted-foreground">{p.home.sitCount - 1 === 1 ? "Une autre annonce est en ligne." : `${p.home.sitCount - 1} autres annonces sont en ligne.`}</p>}
      </div>
    </section>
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

const strip = "-mx-5 flex gap-3.5 overflow-x-auto px-5 pb-3.5 pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:px-0";

function Chez({ p }: { p: FicheMembreProps }) {
  const { pets, photos } = p.home;
  if (pets.length === 0 && photos.length === 0) return null;
  const portraits = pets.filter((a) => a.photo_url);
  const others = pets.filter((a) => !a.photo_url);
  const line = (a: (typeof pets)[number]) => petLine(a, petSpeciesLabel(a.species), petAgeLabel(a.age));
  const mosaic = photos.length > 4;
  const petsNode = (
    <>
      {portraits.length > 0 && (
        <div className={`${strip} mt-3.5 lg:flex-wrap lg:gap-[22px]`} tabIndex={0} role="group" aria-label={`Les animaux de ${p.firstName}`}>
          {portraits.map((a, i) => (
            <figure key={a.id} className={`w-[168px] shrink-0 bg-card p-2 shadow-[0_2px_10px_rgba(60,45,25,.16)] lg:w-[210px] ${["-rotate-1", "rotate-1", "-rotate-[.5deg]"][i % 3]}`}>
              <img src={storageImageUrl(a.photo_url, { width: 420, height: 430 })} alt={a.name || petSpeciesLabel(a.species) || "Animal du foyer"} loading="lazy" width={420} height={430} className="block h-[172px] w-full object-cover lg:h-[210px]" />
              <figcaption className="px-0.5 pb-0.5 pt-2 text-[17px] leading-[1.3]"><span className="font-heading font-semibold">{a.name || petSpeciesLabel(a.species)}</span>{line(a) && <span className="block text-[15px] text-muted-foreground">{line(a)}</span>}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {others.length > 0 && <ul className="mt-3.5 grid gap-1">{others.map((a) => <li key={a.id}><strong className="font-semibold">{a.name || petSpeciesLabel(a.species)}</strong>{line(a) ? `, ${a.name ? line(a).charAt(0).toLowerCase() + line(a).slice(1) : line(a)}` : ""}</li>)}</ul>}
    </>
  );
  const photosNode = photos.length > 0 && (
    <div className={`${strip} mt-[18px] gap-2.5 lg:grid lg:overflow-visible ${mosaic ? "lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-[190px_190px]" : photos.length === 1 ? "lg:grid-cols-1" : photos.length === 2 ? "lg:grid-cols-2" : photos.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`} tabIndex={0} role="group" aria-label={`Photos de la maison de ${p.firstName}`}>
      {photos.map((f, i) => (
        <img key={f.id} src={storageImageUrl(f.photo_url, i === 0 ? { width: 860, height: 800 } : { width: 480, height: 480 })} alt={f.caption || `Chez ${p.firstName}, photo ${i + 1}`} loading="lazy"
          className={`h-[270px] shrink-0 rounded object-cover ${i === 0 ? "w-[270px]" : "w-[200px]"} lg:w-full ${mosaic ? `lg:h-full ${i === 0 ? "lg:row-span-2" : ""} ${i > 4 ? "lg:hidden" : ""}` : photos.length === 1 ? "lg:h-[380px]" : "lg:h-[250px]"}`} />
      ))}
    </div>
  );
  return (
    <Section id="chez" label={`Chez ${p.firstName}`} paper>
      <H2>Chez {p.firstName}</H2>
      {p.homeLine && <p className="mt-1.5 text-muted-foreground">{p.homeLine}</p>}
      {portraits.length > 0 ? <>{petsNode}{photosNode}</> : <>{photosNode}{petsNode}</>}
    </Section>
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
    <Section id="rencontres" label="Ses rencontres">
      <span id="avis" aria-hidden="true" /><span id="confiance" aria-hidden="true" />
      <H2>Ses rencontres</H2>
      {cards.map(({ r, stamp }) => {
        const author = capitalizeFirstName(getMemberPublicFirstName(r.reviewer as never, "Membre"));
        const avatar = getMemberAvatarUrl(r.reviewer as never);
        const stars = Math.min(5, Math.max(0, Number(r.overall_rating) || 0));
        return (
          <article key={r.id} className="mt-5 rounded-md bg-card p-5 shadow-[0_2px_14px_rgba(60,45,25,.10)] lg:px-[34px] lg:py-[30px]">
            <div className="flex items-center gap-4">
              {stamp && stampImage(stamp.region) && <img src={stampImage(stamp.region)!} alt={stampAlt(stamp.region)} loading="lazy" width={400} height={400} className="h-[84px] w-[84px] shrink-0 -rotate-[4deg] object-contain lg:h-[104px] lg:w-[104px]" />}
              <div>
                <h3 className="font-heading text-[21px] font-semibold leading-tight">{r.sit_id ? "Une garde" : "Un coup de main"}{stamp ? ` à ${stamp.commune}` : ""}</h3>
                <p className="mt-1 text-[16px] text-muted-foreground">{reviewDateLabel(r.sit_start_date ?? null, r.sit_end_date ?? null, r.created_at)}</p>
                {stars > 0 && <p role="img" aria-label={`${stars} sur 5`} className="mt-1 tracking-[2px] text-founder">{"★".repeat(stars)}</p>}
              </div>
            </div>
            {r.comment && <blockquote className="mt-4 whitespace-pre-line font-heading text-[18px] leading-[1.58] lg:text-[20px]">« {r.comment} »</blockquote>}
            <p className="mt-4 flex items-center gap-2.5 font-medium">{avatar ? <img src={avatarImageUrl(avatar, 80)} alt="" loading="lazy" width={40} height={40} className="h-10 w-10 rounded-full object-cover" /> : null}{author}</p>
          </article>
        );
      })}
      {p.reviews.length > 3 && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-3 inline-flex min-h-11 items-center text-primary underline underline-offset-4">{all ? "Voir moins" : `Voir les ${p.reviews.length - 3} autres avis`}</button>}
      {p.experiences.length > 0 && (
        <div className="mt-6">
          <h3 className="font-heading text-[21px] font-semibold">Ses gardes vérifiées avant Guardiens</h3>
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
        <ul className="mt-5 flex flex-wrap gap-4" aria-label="Ses timbres">
          {left.map((g) => <li key={g.region} className="flex items-center gap-2.5">{stampImage(g.region) && <img src={stampImage(g.region)!} alt={stampAlt(g.region)} loading="lazy" width={400} height={400} className="h-16 w-16 object-contain" />}<span>{g.communes.join(", ")}</span></li>)}
        </ul>
      )}
      {p.stamps.length >= MAP_FROM_STAMPS && <div className="mt-5"><FranceStampsMap stamps={p.stamps} size={260} /></div>}
      {p.since && <p className="mt-[18px] text-muted-foreground">{sentenceUpper(p.firstName)} a rejoint Guardiens en {p.since}.</p>}
    </Section>
  );
}

function Ask({ p }: { p: FicheMembreProps }) {
  const cls = "flex min-h-[56px] w-full items-center justify-between gap-3 rounded-[14px] border border-border bg-card px-[18px] py-3 text-left leading-snug text-foreground hover:border-primary/50";
  const list = p.chosenQuestion ? [...p.questions].sort((a, b) => Number(b.key === p.chosenQuestion) - Number(a.key === p.chosenQuestion)) : p.questions;
  return (
    <Section id="ecrire" label="Première question" paper>
      <H2>Posez votre première question</H2>
      <p className="mt-1.5 text-muted-foreground">{p.signedIn ? "Touchez une question, elle ouvre votre message. Vous le relisez avant de l'envoyer." : `Touchez une question : votre compte s'ouvre, puis vous écrivez à ${p.firstName}.`}</p>
      <ul className="mt-[18px] grid gap-2.5 lg:grid-cols-2" data-profile-contact>
        {list.map((q) => {
          const to = p.onAsk(q);
          const inner = <><span className={q.key === p.chosenQuestion ? "font-semibold" : ""}>{q.label.replace(" ?", "\u00a0?")}</span><ChevronRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /></>;
          return <li key={q.key}>{to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" className={cls} onClick={() => p.onWrite(q)}>{inner}</button>}</li>;
        })}
      </ul>
    </Section>
  );
}

/** Au-delà d'une dizaine de lignes, la suite s'ouvre au toucher. Le texte entier reste dans la page. */
const LONG_WORDS = 700;
function Words({ texts }: { texts: string[] }) {
  const long = texts.join("").length > LONG_WORDS;
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={`relative mt-3.5 max-w-[700px] space-y-3.5 font-heading text-[19px] font-medium leading-[1.62] lg:text-[21px] ${long && !open ? "max-h-[340px] overflow-hidden" : ""}`}>
        {texts.map((t, i) => <p key={i} className="whitespace-pre-line break-words">{t}</p>)}
        {long && !open && <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent" />}
      </div>
      {long && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 inline-flex min-h-11 items-center text-primary underline underline-offset-4">{open ? "Réduire" : "Lire la suite"}</button>}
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
    <div className="mx-5 mt-7 rounded-[10px] border-[1.5px] border-dashed border-secondary/50 bg-card px-5 py-4 lg:mx-0" data-fiche-own>
      <p className="font-semibold">Votre page, comme les autres la voient</p>
      {missing.length > 0 && <ul className="mt-1.5 grid gap-1 text-muted-foreground">{missing.map((m) => <li key={m}>{m}</li>)}</ul>}
      <div className="mt-2 flex flex-wrap gap-x-5">
        <Link to="/profile" className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{missing.length > 0 ? "Compléter ma page" : "Modifier ma page"}</Link>
        <button type="button" onClick={p.onOpenHeroPicker} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">Changer l'illustration</button>
      </div>
    </div>
  );
}

export default function FicheMembre(p: FicheMembreProps) {
  const [wide, setWide] = useState(false);
  const asked = useRef(false);
  const onRatio = (landscape: boolean) => { if (!asked.current) { asked.current = true; if (landscape) setWide(true); } };
  const canWrite = p.questions.length > 0 && p.plan.kind !== "own";
  const nearby = !p.own && (p.nearby.length > 0 || p.nearbyMore)
    ? <div className="mt-11 px-5 lg:mt-[60px] lg:px-0"><NearbySitters areaLabel={p.nearbyLabel} sitters={p.nearby} moreLink={p.nearbyMore} /></div>
    : null;
  const art = (cls: string) => (
    <picture className={cls}><source media="(max-width: 639px)" srcSet={p.heroMobile} /><img src={p.heroDesktop} alt="" width={1536} height={544} decoding="async" className="profile-hero-art block h-auto w-full object-contain" /></picture>
  );
  return (
    <article className="bg-background pb-11 text-[17px] leading-normal text-foreground font-body lg:mx-auto lg:grid lg:max-w-[1200px] lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-[60px] lg:px-6 lg:pt-[30px]" data-fiche-membre>
      <header className="bg-[hsl(var(--hero-paper))] pb-[26px] lg:sticky lg:top-[calc(var(--public-header-h,0px)+24px)] lg:bg-transparent lg:pb-0">
        {art("block lg:hidden")}
        <div className="px-5 pt-4 lg:p-0">
          <div className={`flex gap-[18px] lg:block ${wide ? "flex-col" : "items-start"}`}>
            <Portrait p={p} wide={wide} onRatio={onRatio} />
            <div className="min-w-0 flex-1 pt-0.5 lg:pt-6">
              <h1 className={`break-words font-heading font-semibold leading-[1.08] ${isLongName(p.firstName) ? "text-[25px] lg:text-[34px]" : "text-[38px] lg:text-[46px]"}`}>{p.firstName === NO_NAME ? "Un membre de Guardiens" : p.firstName}</h1>
              {p.lives && <p className="mt-2 leading-snug lg:text-[18px]">{p.lives}</p>}
              <Proofs p={p} />
            </div>
          </div>
          <div className="mt-[18px] flex flex-wrap items-center gap-2" data-hero-cta>
            <WriteButton p={p} />
            {!p.own && <FavoriteButton targetType="sitter" targetId={p.id} size="md" />}
          </div>
          {p.proposeSit && <div className="mt-2">{p.proposeSit}</div>}
        </div>
      </header>
      <div className="min-w-0">
        {art("hidden lg:block")}
        <OwnInvites p={p} />
        <Now p={p} />
        <VousEt p={p} />
        {(p.bio.length > 0 || p.loves) && (
          <Section label={`${sentenceUpper(p.firstName)}, en quelques mots`} id="mots">
            <H2>{sentenceUpper(p.firstName)}, en quelques mots</H2>
            {p.bio.length > 0 && <Words texts={p.bio} />}
            {p.loves && <p className="mt-[18px] text-muted-foreground">{p.loves}</p>}
          </Section>
        )}
        <Rencontres p={p} />
        <Chez p={p} />
        {(p.facts.length > 0 || p.sitterPhotos.length > 0 || p.lockedPhotos > 0) && (
          <Section id="sa-facon-de-garder" label="Sa façon de garder">
            <H2>Sa façon de garder</H2>
            {p.facts.length > 0 && <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-[22px]">{p.facts.map((f) => <div key={f.label}><dt className="text-[16px] text-muted-foreground">{f.label}</dt><dd className="font-medium leading-snug">{f.text}</dd></div>)}</dl>}
            {p.sitterPhotos.length > 0 && <div className={`${strip} mt-[18px] gap-2.5`} tabIndex={0} role="group" aria-label={`Photos de ${p.firstName}`}>{p.sitterPhotos.map((f, i) => <img key={f.id} src={storageImageUrl(f.photo_url, { width: 480, height: 540 })} alt={f.caption || `Photo ${i + 1} de ${p.firstName}`} loading="lazy" className="h-[230px] w-[200px] shrink-0 rounded object-cover lg:h-[250px] lg:w-[220px]" />)}</div>}
            {p.lockedPhotos > 0 && <p className="mt-4 text-muted-foreground">{sentenceUpper(p.firstName)} partage {p.lockedPhotos} photo{p.lockedPhotos > 1 ? "s" : ""} avec les membres. <Link to={p.signupTo} className="text-primary underline underline-offset-4">Créer un compte pour {p.lockedPhotos > 1 ? "les" : "la"} voir</Link></p>}
          </Section>
        )}
        {p.together.length > 0 && !p.own && (
          <Section id="avec" label={`Avec ${p.firstName}, vous pouvez`}>
            <H2>Avec {p.firstName}, vous pouvez</H2>
            <ul className="mt-2.5 divide-y divide-border">
              {p.together.map((r) => {
                const inner = <><img src={TOGETHER_ART[r.key]} alt="" loading="lazy" className="h-[70px] w-[70px] shrink-0 object-contain lg:h-[84px] lg:w-[84px]" /><span className="min-w-0 flex-1"><span className="block font-heading text-[20px] font-semibold leading-tight">{r.title}</span><span className="mt-0.5 block text-[16px] text-muted-foreground">{r.text}</span></span></>;
                const cls = "flex min-h-[78px] w-full items-center gap-4 py-3 text-left";
                const chevron = <ChevronRight className="h-[22px] w-[22px] shrink-0 text-primary" aria-hidden="true" />;
                if (r.key === "maison" && p.home.sit) return <li key={r.key}><Link to={sitHref(p.home.sit)} className={cls}>{inner}{chevron}</Link></li>;
                if (canWrite) return <li key={r.key}><a href="#ecrire" className={cls}>{inner}{chevron}</a></li>;
                return <li key={r.key} className={cls}>{inner}</li>;
              })}
            </ul>
          </Section>
        )}
        {!p.around && nearby}
        {canWrite && (p.around ? <Ask p={p} /> : <p className="mt-8 px-5 text-muted-foreground lg:px-0">La dernière visite de {p.firstName} date de plus de deux mois. Votre message l'attendra dans sa messagerie.</p>)}
        {p.around && nearby}
        {p.report && <div className="mt-6 px-5 lg:px-0">{p.report}</div>}
      </div>
    </article>
  );
}

/** Le visiteur découvre une page vivante : il est invité à ouvrir la sienne. */
export const YourPage = ({ to }: { to: string }) => (
  <section className="bg-[hsl(var(--hero-paper))]" aria-label="Votre page">
    <div className="mx-auto max-w-[1200px] px-5 pb-7 pt-3 text-center lg:flex lg:items-center lg:gap-12 lg:px-6 lg:py-[34px] lg:text-left">
      <img src={bonjour} alt="" loading="lazy" width={360} height={360} className="mx-auto h-[140px] w-[140px] object-contain lg:mx-10 lg:h-[230px] lg:w-[230px]" />
      <div>
        <H2>Et votre page, elle raconterait quoi&nbsp;?</H2>
        <p className="mb-3 mt-2 text-[17px] text-muted-foreground">Votre maison, vos animaux, ce que vous aimez&nbsp;: ouvrez la vôtre, c'est gratuit.</p>
        <Button asChild size="lg"><Link to={to}>Créer ma page</Link></Button>
      </div>
    </div>
  </section>
);
