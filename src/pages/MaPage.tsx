/**
 * Lot PRF2 (30/12/2026) : le profil est la page du membre. Une seule page par personne, dans l'ordre de la
 * page publique ; on touche un mot souligné ou une photo pour changer. Les rubriques complètes gardent leurs
 * adresses (?section=, ?focus=) et s'ouvrent d'ici. Éteinte par l'interrupteur ma_page.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pencil, ShieldCheck } from "lucide-react";
import { Link, useSearchParams } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import PageMeta from "@/components/PageMeta";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import LoadFailed from "@/components/shared/LoadFailed";
import PostalCodeCityFields from "@/components/profile/PostalCodeCityFields";
import { HeroPickerModal } from "@/components/profile/HeroPickerModal";
import PhotoPrint from "@/components/photo/PhotoPrint";
import { useMemberPhoto } from "@/components/photo/useMemberPhoto";
import Phrase, { Choices, Done, LINK, Word, type PhraseControl } from "@/components/ma-page/Phrase";
import { BioWriter, FirstWords, HelpWriter, Writer } from "@/components/ma-page/Textes";
import Tirage, { Strip } from "@/components/ma-page/Tirage";
import Gouts from "@/components/ma-page/Gouts";
import { tasteArt } from "@/components/ma-page/art";
import { useMaPage } from "@/hooks/useMaPage";
import { useHeroWeights } from "@/hooks/useHeroWeights";
import { usePublicStamps } from "@/hooks/useKeysRewards";
import type { Pet } from "@/hooks/useOwnerProfile";
import { getSitterHeroSources } from "@/lib/heroBank";
import { ALERT_SETTINGS_PATH, useMutualAidRadiusKm } from "@/components/entraide/MutualAidRadiusLine";
import { UNSAID, goesFar, helpsInPhrase, nowSteps, outingOf, tastesInPictures, wordView, type NowKind, type WordKey, type WordPatch } from "@/lib/maPage";
import { membersSharing } from "@/lib/welcomeData";
import { firstOutingTaste, nextOutingSunday, tasteLabel, tasteOutingUrl } from "@/lib/tastes";
import { petAgeLabel, petSpeciesLabel } from "@/lib/petLabels";
import { petNameLabel, stampAlt, stampForReview } from "@/lib/fiche/regles";
import { groupStamps, stampImage } from "@/lib/keysMenagerie";
import { reviewDateLabel } from "@/lib/sitterProfileFacts";
import { formatRatingFr } from "@/lib/formatRatingFr";
import { getMemberPublicFirstName } from "@/lib/memberUtils";
import { capitalizeFirstName } from "@/lib/displayName";
import { isPostalCodeValidForCountry } from "@/lib/setupState";
import banc from "@/assets/aquarelles/arrivee-banc-360.webp";
import bonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";
import boite from "@/assets/aquarelles/es-arrivee-email-384.webp";
import gardes from "@/assets/aquarelles/univers-gardes-320.webp";
import nourrir from "@/assets/accueil/f-nourrir.webp";
import marche from "@/assets/accueil/f-marche.webp";

const H2 = ({ children }: { children: ReactNode }) => <h2 className="font-heading text-[28px] font-semibold leading-[1.18] text-foreground lg:text-[34px]">{children}</h2>;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ block: "center", behavior: "smooth" });

type NowCard = { art: string; title: string; text: string; cta: string; to?: string; act?: () => void };

export default function MaPage({ preview = false }: { preview?: boolean }) {
  const p = useMaPage();
  const [params, setParams] = useSearchParams();
  const view = params.get("vue");
  const setView = (v: string | null) => {
    const next = new URLSearchParams(params);
    if (v) next.set("vue", v); else next.delete("vue");
    setParams(next);
    window.scrollTo({ top: 0 });
  };
  if (p.failed) return <div className="mx-auto max-w-[620px] px-5 py-10"><LoadFailed what="Votre page n'a pas pu s'ouvrir." onRetry={p.retry} /></div>;
  if (!p.ready || !p.user || !p.extras) return <ProfileSkeleton />;
  if (view === "gouts") return <Gouts tastes={p.tastes} saving={p.saving} onSave={p.saveTastes} onBack={() => setView(null)} />;
  return <Page p={p} extras={p.extras} userId={p.user.id!} preview={preview} onTastes={() => setView("gouts")} />;
}

/** Au-delà, un lien : certains foyers ont trente photos. */
const SHOWN_PHOTOS = 8;
type MaPageData = ReturnType<typeof useMaPage>;

function Page({ p, extras, userId, preview, onTastes }: { p: MaPageData; extras: NonNullable<MaPageData["extras"]>; userId: string; preview: boolean; onTastes: () => void }) {
  const me = p.answers.sitter;
  const firstName = capitalizeFirstName(me.first_name.trim());
  const longName = firstName.split(/[\s-]/).some((w) => w.length > 9);
  const verified = !!p.user?.identityVerified;
  const photoUrl = me.avatar_url || null;

  /* ── Changer un mot ─────────────────────────────────────────────── */
  const [open, setOpen] = useState<WordKey | null>(null);
  const [done, setDone] = useState<{ word: WordKey; back: WordPatch } | null>(null);
  const [writing, setWriting] = useState<"bio" | "aide" | "ville" | null>(null);
  const [kept, setKept] = useState<"bio" | "aide" | "ville" | "animal" | null>(null);
  const [petId, setPetId] = useState<string | null>(null);
  const control: PhraseControl = {
    view: (k) => wordView(k, p.answers),
    open, done: done?.word ?? null, saving: p.saving,
    setOpen: (k) => { setOpen(k); setDone(null); },
    onPick: async (k, ids) => {
      const back = await p.saveWord(k, ids);
      if (!back) return;
      setOpen(null);
      setDone({ word: k, back });
      document.getElementById(`mot-${k}`)?.focus({ preventScroll: true });
    },
    onUndo: async () => { if (done && await p.undo(done.back)) setDone(null); },
  };
  const write = (what: typeof writing) => { setKept(null); setWriting(what); };

  /* ── Photo, illustration ────────────────────────────────────────── */
  const photo = useMemberPhoto(p.guards ? "sitter_profile" : "owner_profile", { save: p.uploadAvatar });
  const [heroOpen, setHeroOpen] = useState(false);
  const weights = useHeroWeights();
  const hero = getSitterHeroSources(userId, weights, extras.heroIndex);

  /* ── Ce qui vous plaît ──────────────────────────────────────────── */
  const outingTaste = firstOutingTaste(p.tastes);
  const outing = outingTaste ? outingOf(outingTaste) : null;
  const { data: sharing } = useQuery({ queryKey: ["ma-page-gout", userId, outingTaste], enabled: !!outingTaste, staleTime: 300_000, queryFn: () => membersSharing(outingTaste!) });
  const outingUrl = outingTaste ? tasteOutingUrl(outingTaste, nextOutingSunday(today())) : "/sorties/proposer";

  /* ── Vos rencontres ─────────────────────────────────────────────── */
  const stamps = usePublicStamps(userId);
  const rated = extras.reviews.filter((r) => Number(r.overall_rating) > 0);
  const note = rated.length ? rated.reduce((n, r) => n + Number(r.overall_rating), 0) / rated.length : 0;

  /* ── Maintenant ─────────────────────────────────────────────────── */
  const quiet = p.pets.find((a) => !a.character.trim());
  const quietName = quiet ? petNameLabel(quiet.name) || "votre animal" : "";
  const steps = nowSteps({
    photo: !!photoUrl, bio: me.bio, tastes: p.tastes.length, guards: p.guards, hosts: p.hosts,
    animalsSaid: me.animal_types.length > 0, quietPet: !!quiet, housePhotos: extras.housePhotos.length, verified, outing: !!outing,
  });
  const [later, setLater] = useState<NowKind[]>([]);
  const now = steps.find((s) => !later.includes(s)) ?? null;
  const cards: Record<NowKind, NowCard> = {
    photo: { art: bonjour, title: "Montrez-vous", text: "Une photo où l'on voit votre visage. Celle de vos vacances fera très bien l'affaire.", cta: "Choisir ma photo", act: photo.pick },
    bio: { art: banc, title: "Dites qui vous êtes", text: "Quelques mots, comme vous les diriez à quelqu'un qui vous ouvre sa porte.", cta: "Écrire quelques mots", act: () => write("bio") },
    gouts: { art: marche, title: "Dites ce qui vous plaît", text: "La marche, la cuisine, les cartes : c'est par là que l'on se trouve des points communs.", cta: "Choisir mes goûts", act: onTastes },
    garder: { art: nourrir, title: "Qui aimez-vous garder ?", text: "Chiens, chats, poules : un mot suffit, et les bonnes annonces arrivent plus vite.", cta: "Choisir", act: () => { control.setOpen("animaux"); goTo("mot-animaux"); } },
    animal: { art: banc, title: `Présentez ${quietName}`, text: "Son caractère, ses habitudes, ce qui le rend heureux. Une phrase suffit.", cta: quiet?.name ? `Écrire sur ${quietName}` : "Écrire une phrase", act: () => { setKept(null); setPetId(quiet?.id ?? null); } },
    maison: { art: gardes, title: "Montrez votre maison", text: "Une photo du salon ou du jardin, et l'on s'y voit déjà.", cta: "Ajouter une photo", to: "/owner-profile?section=gallery" },
    identite: { art: gardes, title: "Faites vérifier votre identité", text: "Une pièce d'identité, une seule fois. Votre page porte ensuite la mention « Identité vérifiée ».", cta: "Vérifier mon identité", to: "/settings?section=security" },
    sortie: { art: outingTaste ? tasteArt(outingTaste) : marche, title: outing ? `${outing.title} avec les gens du coin ?` : "", text: "Le jour, l'heure et le texte sont déjà prêts. Vous relisez, puis vous proposez.", cta: "Voir la proposition", to: outingUrl },
  };

  const pet = p.pets.find((a) => a.id === petId) ?? null;
  const helps = me.helps_with.trim();
  // La distance des coups de main est à part : elle ne dit rien des gardes.
  const helpKm = useMutualAidRadiusKm(me.available_for_help);
  const publicUrl = `/gardiens/${userId}${preview ? "?apercu=fiche" : ""}`;
  const pictures = tastesInPictures(p.tastes);
  const newcomer = !me.bio.trim();
  const longBio = me.bio.trim().length > 700;
  const [readAll, setReadAll] = useState(false);
  const dispo = control.view("dispo");

  const nowNode = now && (
    <section aria-label="Maintenant" data-ma-page-now={now} className="mx-5 mt-6 rounded-md bg-card px-5 pb-3 pt-5 shadow-[0_2px_14px_rgba(60,45,25,.12)] lg:mx-0 lg:mt-6 lg:w-[390px] lg:shrink-0">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1 font-semibold text-secondary">Maintenant</p>
          <h2 className="text-balance font-heading text-[25px] font-semibold leading-[1.18]">{cards[now].title}</h2>
        </div>
        <img src={cards[now].art} alt="" className="h-[112px] w-[112px] shrink-0 object-contain" />
      </div>
      <p className="mb-3 mt-2.5">{cards[now].text}</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {cards[now].to
          ? <Button asChild size="lg"><Link to={cards[now].to!}>{cards[now].cta}</Link></Button>
          : <Button type="button" size="lg" onClick={cards[now].act}>{cards[now].cta}</Button>}
        {steps.some((s) => s !== now && !later.includes(s)) && <button type="button" className={LINK} onClick={() => setLater([...later, now])}>Plus tard</button>}
      </div>
    </section>
  );

  return (
    <div className="pb-0 text-[17px] leading-normal text-foreground lg:mx-auto lg:max-w-[1120px] lg:px-6 lg:pb-14" data-ma-page>
      <PageMeta title="Votre page | Guardiens" description="Votre page Guardiens : ce que vous aimez, chez vous, votre façon de garder." path="/profile" noindex />
      <header className="relative bg-[hsl(var(--hero-paper))] pb-6 lg:bg-transparent lg:pb-0">
        <div className="relative overflow-hidden lg:rounded-b-md lg:bg-[hsl(var(--hero-paper))]">
          <picture><source media="(max-width: 639px)" srcSet={hero.mobile} /><img src={hero.desktop} alt="" width={1536} height={544} decoding="async" className="profile-hero-art block h-[150px] w-full object-cover object-bottom lg:h-[320px]" /></picture>
          <button type="button" onClick={() => setHeroOpen(true)} aria-label="Changer l'illustration" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-card/85 text-primary shadow-sm"><Pencil className="h-[19px] w-[19px]" aria-hidden="true" /></button>
        </div>
        <div className="flex items-start gap-[18px] px-5 pt-3.5 lg:gap-8 lg:px-7 lg:pt-0">
          <div className="shrink-0 text-center lg:relative lg:-mt-24">
            <button type="button" onClick={photo.pick} disabled={photo.preparing} aria-label={photoUrl ? "Changer ma photo" : "Ajouter ma photo"} className="flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
              <span className="block lg:hidden"><PhotoPrint url={photoUrl} width={118} /></span>
              <span className="hidden lg:block"><PhotoPrint url={photoUrl} width={196} /></span>
              <span className="mt-1.5 inline-flex min-h-8 items-center text-[16px] font-medium text-primary underline underline-offset-4">{photoUrl ? "Changer" : "Ma photo"}</span>
            </button>
          </div>
          <div className="min-w-0 flex-1 pt-1 lg:pt-5">
            <h1 className={cn("break-words font-heading font-semibold leading-[1.08]", longName ? "text-[25px] lg:text-[34px]" : "text-[36px] lg:text-[46px]")}>{firstName || "Votre page"}</h1>
            {!firstName && <p><Link to={p.guards ? "/profile?section=identite" : "/owner-profile?section=identity"} className={LINK}>Dire mon prénom</Link></p>}
            <p className="mt-1.5"><Word id="mot-ville" text={me.city || "Dire ma ville"} said open={writing === "ville"} onToggle={() => write(writing === "ville" ? null : "ville")} /></p>
            <ul className="mt-2 grid gap-1 text-[16px] lg:text-[17px]" aria-label="Ce que l'on voit d'abord">
              {verified && <li className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />Identité vérifiée</li>}
              {note > 0 && <li className="flex items-center gap-2"><span aria-hidden="true" className="w-5 text-center text-founder">★</span>{formatRatingFr(note)} sur 5, {rated.length} avis</li>}
              {p.guards && <li className="flex items-center gap-2"><span aria-hidden="true" className={cn("mx-[5px] h-2.5 w-2.5 shrink-0 rounded-full", me.is_available ? "bg-primary" : "border border-secondary")} /><Word id="mot-dispo" text={dispo.text} said open={open === "dispo"} onToggle={() => control.setOpen(open === "dispo" ? null : "dispo")} /></li>}
            </ul>
            <p className="mt-1 hidden lg:block"><Link to={publicUrl} className={LINK}>Voir comme un visiteur</Link></p>
          </div>
          <div className="hidden lg:block">{nowNode}</div>
        </div>
        <div className="px-5 lg:px-7">
          {open === "dispo" && <Choices c={control} k="dispo" />}
          {open !== "dispo" && done?.word === "dispo" && <Done onUndo={control.onUndo} saving={p.saving} />}
          {writing === "ville" && <CityWriter p={p} onClose={(ok) => { write(null); if (ok) setKept("ville"); }} />}
          {kept === "ville" && <Done />}
          <Link to={publicUrl} className={cn(LINK, "mt-2 lg:hidden")}>Voir comme un visiteur</Link>
        </div>
      </header>
      <div className="lg:hidden">{nowNode}</div>

      <div className="px-5 lg:px-7">
        <p className="mt-6 text-muted-foreground lg:mt-9">{newcomer ? "Votre page se remplit à votre rythme. Touchez un mot souligné ou une photo pour commencer." : "Voici votre page. Touchez un mot souligné ou une photo pour le changer."}</p>

        <section aria-label="Vous, en quelques mots" className="mt-8 max-w-[760px]">
          <div className="mb-3 flex items-center justify-between gap-2 lg:justify-start">
            <H2>Vous, en quelques mots</H2>
            {!newcomer && writing !== "bio" && <button type="button" aria-label="Modifier vos quelques mots" onClick={() => write("bio")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-primary hover:bg-primary/10"><Pencil className="h-[19px] w-[19px]" aria-hidden="true" /></button>}
          </div>
          {writing === "bio"
            ? <BioWriter bio={me.bio} saving={p.saving} onSave={async (bio) => { const ok = await p.saveAbout({ bio }); if (ok) setKept("bio"); return ok; }} onClose={() => setWriting(null)} />
            : newcomer
              ? <FirstWords firstName={firstName} saving={p.saving} onSave={async (bio) => { const ok = await p.saveAbout({ bio }); if (ok) setKept("bio"); return ok; }} onWrite={() => write("bio")} />
              : <>
                <p className={cn("whitespace-pre-line break-words font-heading text-[20px] font-medium leading-[1.62] lg:text-[23px]", longBio && !readAll && "line-clamp-[10]")}>{me.bio.trim()}</p>
                {longBio && <button type="button" className={LINK} aria-expanded={readAll} onClick={() => setReadAll(!readAll)}>{readAll ? "Replier" : "Tout lire"}</button>}
              </>}
          {kept === "bio" && writing !== "bio" && <Done />}
        </section>

        <section aria-label="Ce qui vous plaît" className="mt-11 lg:mt-14 lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          <div>
            <H2>Ce qui vous plaît</H2>
            {pictures.length > 0
              ? <div className="mt-3 flex gap-2.5 lg:gap-5">{pictures.map((t) => <div key={t} className="max-w-[170px] flex-1 text-center font-medium leading-tight"><img src={tasteArt(t)} alt="" width={240} height={240} loading="lazy" className="mx-auto mb-2 aspect-square w-[104px] max-w-full object-contain lg:w-[150px]" />{tasteLabel(t)}</div>)}</div>
              : <p className="mt-2 text-muted-foreground">Vos goûts donnent des idées de sorties et de rencontres près de chez vous.</p>}
            {p.tastes.length > pictures.length && <p className="mt-3">Et aussi : {p.tastes.filter((t) => !pictures.includes(t)).map((t) => tasteLabel(t).toLowerCase()).join(", ")}.</p>}
          </div>
          <div className="mt-3 lg:mt-14">
            {outing && sharing ? <p>À moins de 30 km, {sharing} membres aiment aussi {outing.noun}.</p> : null}
            <div className="mb-3 flex flex-wrap gap-x-6">
              <button type="button" className={LINK} onClick={onTastes}>{p.tastes.length ? "Changer mes goûts" : "Choisir mes goûts"}</button>
              {outing && now !== "sortie" && <Link to={outingUrl} className={LINK}>Proposer {outing.title.charAt(0).toLowerCase() + outing.title.slice(1)}</Link>}
            </div>
            <Phrase c={control} parts={[p.guards ? "Un jour, j'aimerais garder " : "Un jour, j'aimerais aller ", { word: "reve" }, "."]} />
          </div>
        </section>
      </div>

      {p.hosts && (
        <section aria-label="Chez vous" className="mt-11 bg-[hsl(var(--hero-paper))] px-5 py-9 lg:mt-14 lg:rounded-md lg:px-7 lg:py-10" data-ma-page-chez>
          <div className="mb-3"><H2>Chez vous</H2></div>
          <Strip label="Vos animaux et votre maison">
            {p.pets.map((a, i) => {
              const name = petNameLabel(a.name) || petSpeciesLabel(a.species) || "Votre animal";
              return <Tirage key={a.id} index={i} title={name} line={[a.name ? petSpeciesLabel(a.species) : null, petAgeLabel(a.age)].filter(Boolean).join(", ")} photo={a.photo_url} art={nourrir} open={petId === a.id} onClick={() => { setKept(null); setPetId(petId === a.id ? null : a.id!); }} />;
            })}
            {p.pets.length === 0 && <Tirage index={0} title="Vos animaux" action="Les présenter" art={nourrir} to="/owner-profile?section=animals" />}
            {extras.housePhotos.slice(0, SHOWN_PHOTOS).map((f, i) => <Tirage key={f.id} index={p.pets.length + i} title={f.caption?.trim() || "Chez vous"} alt={f.caption?.trim() || `Chez vous, photo ${i + 1}`} photo={f.photo_url} to="/owner-profile?section=gallery" />)}
            {extras.housePhotos.length === 0
              ? <Tirage index={1} title="Votre maison" action="Ajouter une photo" art={gardes} to="/owner-profile?section=gallery" />
              : extras.housePhotos.length < 3 && <Tirage index={2} title={extras.housePhotos.some((f) => /chambre/i.test(f.caption ?? "")) ? "Une autre pièce" : "La chambre du gardien"} action="Ajouter une photo" to="/owner-profile?section=gallery" />}
          </Strip>
          {extras.housePhotos.length > SHOWN_PHOTOS && <Link to="/owner-profile?section=gallery" className={LINK}>Voir mes {extras.housePhotos.length} photos</Link>}
          {pet && <PetWriter pet={pet} p={p} onClose={(ok) => { setPetId(null); if (ok) setKept("animal"); }} />}
          {!pet && kept === "animal" && <Done />}
          <Phrase className="mt-5 max-w-[760px]" c={control} parts={["Quand je pars, j'aimerais une présence ", { word: "attente" }, ", et des nouvelles ", { word: "nouvelles" }, ". Avant la garde, je préfère ", { word: "avant" }, "."]} />
        </section>
      )}

      <div className="px-5 lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:px-7">
        {p.guards && (
          <section aria-label="Quand vous gardez" className="mt-11 lg:mt-14">
            <div className="mb-3"><H2>Quand vous gardez</H2></div>
            <Phrase c={control} parts={["Je garde ", { word: "animaux" }, ". Je pars volontiers ", { word: "lieux" }, ", pour ", { word: "duree" }, " ou plus. Sur place, je suis là ", { word: "presence" }, ". Je viens ", { word: "transport" }, "."]} />
            {goesFar(me.travel_zones) && <p className="mt-2">Pour recevoir aussi les annonces lointaines : <Link to={ALERT_SETTINGS_PATH} className={LINK}>choisir mes alertes</Link></p>}
            {extras.sittingPhotos.length > 0 && <div className="mt-5"><Strip label="Vos photos de gardes">{extras.sittingPhotos.slice(0, SHOWN_PHOTOS).map((f, i) => <Tirage key={f.id} index={i} title={f.caption?.trim() || "En garde"} photo={f.photo_url} to="/profile?section=galerie" />)}</Strip></div>}
            {extras.sittingPhotos.length > SHOWN_PHOTOS && <Link to="/profile?section=galerie" className={LINK}>Voir mes {extras.sittingPhotos.length} photos</Link>}
            {extras.sittingPhotos.length === 0 && <Link to="/profile?section=galerie" className={LINK}>Ajouter une photo de vous avec un animal</Link>}
          </section>
        )}
        <section aria-label="Vos coups de main" className="mt-11 lg:mt-14">
          <div className="mb-3"><H2>Vos coups de main</H2></div>
          {writing === "aide"
            ? <HelpWriter value={helps} saving={p.saving} onSave={async (t) => { const ok = await p.saveAbout({ helps_with: t }); if (ok) setKept("aide"); return ok; }} onClose={() => setWriting(null)} />
            : <p className="font-heading text-[20px] font-medium leading-[1.8] lg:text-[21px]">Ce que je propose volontiers : <Word text={helpsInPhrase(helps) || UNSAID} said={!!helpsInPhrase(helps)} open={false} onToggle={() => write("aide")} after="." /></p>}
          {kept === "aide" && writing !== "aide" && <Done />}
          {helpKm !== null && <p className="mt-2">Les demandes vous arrivent jusqu'à {helpKm} km autour de chez vous. <Link to={ALERT_SETTINGS_PATH} className={LINK}>Changer la distance</Link></p>}
          <Link to="/profile?section=savoir-faire" className={LINK}>Mes savoir-faire, et qui peut me les demander</Link>
        </section>
      </div>

      <div className="px-5 lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:px-7">
        <section aria-label="Vos rencontres" className="mt-11 pb-10 lg:mt-14 lg:pb-0">
          <H2>Vos rencontres</H2>
          {extras.reviews.slice(0, 2).map((r) => {
            const stamp = r.sit_id ? stampForReview(stamps, null, extras.reviews.filter((x) => x.sit_id).length) : null;
            return (
              <article key={r.id} className="mt-4">
                <div className="flex items-center gap-4">
                  {stamp && stampImage(stamp.region) && <img src={stampImage(stamp.region)!} alt={stampAlt(stamp.region)} loading="lazy" width={400} height={400} className="h-[92px] w-[92px] shrink-0 -rotate-[4deg] object-contain" />}
                  <div>
                    <h3 className="font-heading text-[20px] font-semibold leading-tight">{r.sit_id ? "Une garde" : "Un coup de main"}{stamp ? ` à ${stamp.commune}` : ""}</h3>
                    <p className="mt-1 text-muted-foreground">{reviewDateLabel(r.sit_start_date ?? null, r.sit_end_date ?? null, r.created_at)}</p>
                  </div>
                </div>
                {r.comment && <blockquote className="mt-3.5 line-clamp-6 whitespace-pre-line font-heading text-[19px] font-medium leading-[1.6]">« {r.comment} »</blockquote>}
                <p className="mt-2 font-medium">{capitalizeFirstName(getMemberPublicFirstName(r.reviewer as never, "Membre"))}</p>
              </article>
            );
          })}
          {extras.reviews.length === 0 && stamps.length > 0 && <ul className="mt-4 flex flex-wrap gap-4" aria-label="Vos timbres">{groupStamps(stamps).map((g) => <li key={g.region} className="flex items-center gap-2.5">{stampImage(g.region) && <img src={stampImage(g.region)!} alt={stampAlt(g.region)} loading="lazy" className="h-16 w-16 object-contain" />}<span>{g.communes.join(", ")}</span></li>)}</ul>}
          {extras.reviews.length === 0 && stamps.length === 0 && <p className="mt-2 text-muted-foreground">Après une garde ou un coup de main, les mots de la personne se lisent ici.</p>}
          {extras.reviews.length > 2 && <p><Link to={`${publicUrl}#rencontres`} className={LINK}>Lire les {extras.reviews.length} avis</Link></p>}
          {p.guards && <p><Link to="/profile?section=experiences" className={LINK}>Ajouter une garde faite avant Guardiens</Link></p>}
        </section>

        <section aria-label="Rien que pour vous" className="-mx-5 bg-primary/10 px-5 pb-10 pt-7 lg:mx-0 lg:mt-14 lg:rounded-md lg:px-7 lg:pb-7">
          <div className="mb-2 flex items-end gap-3.5">
            <div className="flex-1"><h2 className="font-heading text-[26px] font-semibold leading-tight">Rien que pour vous</h2><p className="mt-1.5">Vos réglages. Personne d'autre ne les voit.</p></div>
            <img src={boite} alt="" loading="lazy" className="h-[84px] w-[88px] shrink-0 object-contain" />
          </div>
          <Setting to="/settings?section=security" title="Votre identité" text={verified ? "Vérifiée" : "À vérifier, une seule fois"} />
          <Setting to="/settings?section=notifications" title="Vos emails" text="Ce que vous recevez, et quand" />
          <Setting to="/settings?section=privacy" title="Qui voit votre page" text="Ce qui est public, ce qui reste entre membres" />
          <Setting to="/settings?section=spaces" title="Garder, faire garder" text={p.guards && p.hosts ? "Vous faites les deux" : p.guards ? "Vous gardez" : "Vous faites garder"} />
          <details className="mt-2 border-t border-primary/20 pt-2">
            <summary className="flex min-h-11 cursor-pointer items-center font-medium text-primary underline underline-offset-4">Toutes mes réponses, en détail</summary>
            <ul className="pb-2">
              <Detail to={p.guards ? "/profile?section=identite" : "/owner-profile?section=identity"}>Mon nom et ma présentation</Detail>
              {p.guards && <><Detail to="/profile?section=profil">Mon rythme, mes langues, ma façon de garder</Detail><Detail to="/profile?section=experience">Mon expérience des animaux</Detail><Detail to="/profile?section=mobilite">Où et quand je peux garder</Detail></>}
              {p.hosts && <><Detail to="/owner-profile?section=housing">Mon logement</Detail><Detail to="/owner-profile?section=animals">Mes animaux, leurs habitudes et leurs soins</Detail><Detail to="/owner-profile?section=rules">Ce que j'attends et les règles de la maison</Detail><Detail to="/owner-profile?section=communication">L'accueil et les nouvelles</Detail></>}
            </ul>
          </details>
        </section>
      </div>
      {photo.node}
      <HeroPickerModal open={heroOpen} onClose={() => setHeroOpen(false)} userId={userId} currentIndex={extras.heroIndex} onSaved={p.setHeroIndex} />
    </div>
  );
}

const Setting = ({ to, title, text }: { to: string; title: string; text: string }) => (
  <Link to={to} className="block py-2"><span className="block font-medium text-primary underline underline-offset-4">{title}</span><span className="block">{text}</span></Link>
);
const Detail = ({ to, children }: { to: string; children: ReactNode }) => <li><Link to={to} className={LINK}>{children}</Link></li>;

function PetWriter({ pet, p, onClose }: { pet: Pet; p: MaPageData; onClose: (saved: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const saved = useRef(false);
  const name = petNameLabel(pet.name) || "votre animal";
  useEffect(() => { saved.current = false; }, [pet.id]);
  return (
    <div className="mt-2 max-w-[760px]" key={pet.id} data-ma-page-animal>
      <p className="mb-2 font-medium">{name}, en une phrase</p>
      <Writer label={`${name}, en une phrase`} value={pet.character} max={200} rows={3} saving={busy} placeholder="Câlin le matin, joueur le soir, et toujours partant pour une balade."
        onSave={async (character) => { setBusy(true); try { saved.current = await p.updatePet({ ...pet, character }); return saved.current; } finally { setBusy(false); } }}
        onClose={() => onClose(saved.current)} />
      <Link to="/owner-profile?section=animals" className={LINK}>Sa photo, ses habitudes, ses soins</Link>
    </div>
  );
}

function CityWriter({ p, onClose }: { p: MaPageData; onClose: (saved: boolean) => void }) {
  const me = p.answers.sitter;
  const [v, setV] = useState({ city: me.city, postal_code: me.postal_code, country: me.country, latitude: me.latitude ?? null, longitude: me.longitude ?? null });
  const ok = !!v.city.trim() && isPostalCodeValidForCountry(v.postal_code, v.country);
  return (
    <div className="mt-3 max-w-[620px] border-t border-border pt-4">
      <PostalCodeCityFields city={v.city} postalCode={v.postal_code} country={v.country} onChange={(patch) => setV((old) => ({ ...old, ...patch }))} />
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        <Button type="button" variant="outline" size="lg" disabled={!ok || p.saving} onClick={async () => { if (await p.saveAbout(v)) onClose(true); }}>Enregistrer</Button>
        <button type="button" className={LINK} onClick={() => onClose(false)}>Laisser comme avant</button>
      </div>
    </div>
  );
}
