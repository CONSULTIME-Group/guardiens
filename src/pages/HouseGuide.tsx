import LoadFailed from "@/components/shared/LoadFailed";
import { useState, useEffect, createContext, useContext, useRef } from "react";
import { useParams, Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Home, Phone, Wifi, Info, Car, Mail, Sprout, Ban, MessageSquare } from "lucide-react";
import Head from "@/components/seo/Head";
import { readFormDraft, writeFormDraft, clearFormDraft, getFormDraftSavedAt } from "@/lib/formDraft";
import DraftStatus, { type DraftState } from "@/components/shared/DraftStatus";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { markHouseGuideRead } from "@/lib/houseGuideRead";
import AlmaTipLine from "@/components/ai/alma/AlmaTipLine";
import { houseGuideTip } from "@/lib/almaMoments";

interface GuideData {
  id?: string;
  property_id: string;
  user_id: string;
  exact_address: string;
  access_codes: string;
  key_instructions: string;
  wifi_name: string;
  wifi_password: string;
  wifi_instructions: string;
  vet_name: string;
  vet_phone: string;
  vet_address: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  neighbor_name: string;
  neighbor_phone: string;
  plumber_phone: string;
  electrician_phone: string;
  detailed_instructions: string;
  trash_days: string;
  heating_instructions: string;
  appliance_notes: string;
  parking_instructions: string;
  mail_instructions: string;
  plants_watering: string;
  forbidden_zones: string;
  owner_message: string;
  published: boolean;
}

/**
 * Champs jamais écrits dans le stockage du navigateur.
 * Ce sont les moyens d'entrer physiquement dans la maison (adresse exacte,
 * codes d'accès, instructions de clés) et le mot de passe du réseau WiFi.
 * Sur un poste partagé, une copie locale en clair les exposerait pendant
 * sept jours. Les dix neuf autres champs restent protégés contre la perte.
 */
const SENSITIVE_FIELDS = [
  "exact_address",
  "access_codes",
  "key_instructions",
  "wifi_password",
] as const satisfies readonly (keyof GuideData)[];

type LocalGuideDraft = Omit<GuideData, (typeof SENSITIVE_FIELDS)[number]>;

/** Retire les champs sensibles avant écriture locale. */
const stripSensitive = (g: GuideData): LocalGuideDraft => {
  const copy = { ...g } as Partial<GuideData>;
  for (const field of SENSITIVE_FIELDS) delete copy[field];
  return copy as LocalGuideDraft;
};

const emptyGuide = (propertyId: string, userId: string): GuideData => ({
  property_id: propertyId,
  user_id: userId,
  exact_address: "",
  access_codes: "",
  key_instructions: "",
  wifi_name: "",
  wifi_password: "",
  wifi_instructions: "",
  vet_name: "",
  vet_phone: "",
  vet_address: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  neighbor_name: "",
  neighbor_phone: "",
  plumber_phone: "",
  electrician_phone: "",
  detailed_instructions: "",
  trash_days: "",
  heating_instructions: "",
  appliance_notes: "",
  parking_instructions: "",
  mail_instructions: "",
  plants_watering: "",
  forbidden_zones: "",
  owner_message: "",
  published: false,
});

const Section = ({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) => (
  <section className="mt-6">
    <div className="flex items-center gap-2 mb-3">
      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
      <h2 className="font-heading text-base font-semibold">{title}</h2>
    </div>
    <div className="space-y-3">{children}</div>
  </section>
);

const ReadOnlyContext = createContext(false);

const Field = ({ label, value, onChange, placeholder, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) => {
  const readOnly = useContext(ReadOnlyContext);
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground mb-1 block">{label}</label>
      {readOnly ? (
        <p className={`text-sm whitespace-pre-line ${value ? "text-foreground" : "text-muted-foreground italic"}`}>
          {value || "Non renseigné"}
        </p>
      ) : type === "textarea" ? (
        <Textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="text-sm" rows={3} />
      ) : (
        <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="text-sm" />
      )}
    </div>
  );
};

type AccessState = "owner" | "readable" | "pending" | "denied";

const HouseGuide = () => {
  const { propertyId } = useParams<{ propertyId: string }>();
  const { user } = useAuth();
  const [guide, setGuide] = useState<GuideData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [hasPool, setHasPool] = useState(false);
  const [access, setAccess] = useState<AccessState>("denied");
  const markedReadRef = useRef<string | null>(null);
  const [openDate, setOpenDate] = useState<Date | null>(null);

  // Filet local : 19 champs libres, hors champs sensibles jamais stockés.
  // Clé versionnée : les copies écrites par l'ancien code (clé v1) contenaient
  // des données sensibles en clair, elles sont purgées au premier chargement.
  const legacyDraftKey = propertyId && user ? `house-guide:${user.id}:${propertyId}` : null;
  const localDraftKey = propertyId && user ? `house-guide:v2:${user.id}:${propertyId}` : null;
  const [draftState, setDraftState] = useState<DraftState>("idle");
  const [localDraftSavedAt, setLocalDraftSavedAt] = useState<number | null>(null);
  const [localDraftRestored, setLocalDraftRestored] = useState(false);
  const [dirty, setDirty] = useState(false);
  const loadedRef = useRef(false);

  useUnsavedChanges(dirty);

  // Purge inconditionnelle des copies locales héritées, et de toute copie
  // contenant encore un champ sensible, sans jamais tenter de les restaurer.
  useEffect(() => {
    if (legacyDraftKey) clearFormDraft(legacyDraftKey);
    if (!localDraftKey) return;
    const existing = readFormDraft<Record<string, unknown>>(localDraftKey);
    if (existing && SENSITIVE_FIELDS.some((f) => f in existing)) {
      clearFormDraft(localDraftKey);
    }
  }, [legacyDraftKey, localDraftKey]);

  useEffect(() => {
    if (!propertyId || !user) return;


    const load = async () => {
      setLoading(true);
      setLoadFailed(false);
      const [{ data: property, error: propertyError }, { data, error: guideError }] = await Promise.all([
        supabase.from("properties").select("id, user_id, equipments").eq("id", propertyId).maybeSingle(),
        supabase.from("house_guides").select("*").eq("property_id", propertyId).maybeSingle(),
      ]);
      // Un guide non lu ne s'ouvre jamais vide : l'enregistrer remplacerait le vrai.
      if (propertyError || guideError) { setLoadFailed(true); setLoading(false); return; }

      const isOwner = !!property && property.user_id === user.id;
      setHasPool((property?.equipments ?? []).includes("Piscine"));
      const base = emptyGuide(propertyId, user.id);
      let loaded: GuideData = base;
      if (data) {
        // Normalise les champs nullables (DB) en strings vides pour les inputs contrôlés
        const merged: GuideData = { ...base } as GuideData;
        for (const key of Object.keys(base) as Array<keyof GuideData>) {
          const v = (data as any)[key];
          if (key === "published") {
            (merged as any)[key] = v === true;
          } else if (typeof v === "string") {
            (merged as any)[key] = v;
          }
        }
        merged.id = (data as any).id;
        loaded = merged;
      }

      // Copie locale plus récente que la base : on la restaure et on prévient.
      // Une copie antérieure à la dernière modification en base est simplement
      // ignorée, jamais supprimée : une comparaison d'horloges ne doit pas
      // détruire une saisie.
      if (isOwner && localDraftKey) {
        const local = readFormDraft<LocalGuideDraft>(localDraftKey);
        const localSavedAt = getFormDraftSavedAt(localDraftKey);
        const remoteUpdatedAt = (data as any)?.updated_at
          ? new Date((data as any).updated_at).getTime()
          : null;
        const localIsFresher =
          localSavedAt !== null &&
          (remoteUpdatedAt === null || localSavedAt > remoteUpdatedAt);

        if (local && localIsFresher) {
          const candidate = { ...loaded, ...local, id: loaded.id } as GuideData;
          if (JSON.stringify({ ...candidate, id: undefined }) !== JSON.stringify({ ...loaded, id: undefined })) {
            loaded = candidate;
            setLocalDraftRestored(true);
            // Pas de passage en « modifié » : le propriétaire n'a rien touché,
            // l'avertissement de sortie ne doit pas s'armer au chargement.
          }
        }
      }

      setGuide(loaded);


      if (isOwner) {
        setAccess("owner");
      } else if (data) {
        setAccess("readable");
        // Lot L9 : première ouverture par le gardien retenu, notée pour le propriétaire.
        if (markedReadRef.current !== propertyId) {
          markedReadRef.current = propertyId;
          void markHouseGuideRead(propertyId);
        }
      } else {
        // Guide non lisible : soit la garde n'a pas encore atteint l'ouverture
        // à J-7, soit la personne n'a aucun droit d'accès.
        const { data: apps } = await supabase
          .from("applications")
          .select("status, sit:sits!inner(id, start_date, property_id, status)")
          .eq("sitter_id", user.id)
          .eq("status", "accepted")
          .eq("sits.property_id", propertyId);

        const upcoming = (apps ?? [])
          .map((a: any) => a.sit)
          .filter((s: any) => s && (s.status === "confirmed" || s.status === "in_progress") && s.start_date)
          .sort((a: any, b: any) => a.start_date.localeCompare(b.start_date))[0];

        if (upcoming) {
          const start = new Date(`${upcoming.start_date}T00:00:00`);
          const open = new Date(start.getTime() - 7 * 86400000);
          setOpenDate(open);
          setAccess("pending");
        } else {
          setAccess("denied");
        }
      }
      setLoading(false);
      setTimeout(() => { loadedRef.current = true; }, 300);
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyId, user, attempt]);

  // Copie locale automatique (400 ms) une fois le guide chargé.
  useEffect(() => {
    if (!guide || !localDraftKey || access !== "owner" || !loadedRef.current || !dirty) return;
    setDraftState("saving");
    const t = setTimeout(() => {
      writeFormDraft<LocalGuideDraft>(localDraftKey, stripSensitive(guide));
      const now = Date.now();
      setLocalDraftSavedAt(now);
      setDraftState("saved");
    }, 400);
    return () => clearTimeout(t);
  }, [guide, localDraftKey, access, dirty]);

  const update = <K extends keyof GuideData>(field: K, value: GuideData[K]) => {
    if (!guide) return;
    setDirty(true);
    setGuide({ ...guide, [field]: value });
  };

  const handleSave = async () => {
    if (!guide || !user) return;
    setSaving(true);
    // Snapshot pour rollback en cas d'échec
    const snapshot: GuideData = { ...guide };
    // La date de modification est envoyée explicitement, pour ne pas dépendre
    // seulement du trigger en base dans la comparaison de fraîcheur.
    const payload = { ...guide, user_id: user.id, updated_at: new Date().toISOString() };
    delete (payload as any).id;

    try {
      if (guide.id) {
        const { error } = await supabase
          .from("house_guides")
          .update(payload as any)
          .eq("id", guide.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("house_guides")
          .insert(payload as any)
          .select("id")
          .single();
        if (error) throw error;
        if (data) setGuide({ ...guide, id: data.id });
      }
      if (localDraftKey) clearFormDraft(localDraftKey);
      setDirty(false);
      setLocalDraftRestored(false);
      setDraftState("idle");
      toast({ title: "Guide sauvegardé" });

    } catch (err: any) {
      console.error("[HouseGuide] save failed", err);
      // Rétablir l'état du formulaire tel qu'avant la tentative de sauvegarde
      setGuide(snapshot);
      toast({
        variant: "destructive",
        title: "Sauvegarde impossible",
        description: (err?.message || "Vérifiez votre connexion et réessayez.") + " Vos modifications ont été restaurées localement.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6 text-muted-foreground">Chargement...</div>;
  if (loadFailed) return <LoadFailed className="m-6" what="Ce guide de la maison n'a pas pu s'ouvrir." onRetry={() => setAttempt((n) => n + 1)} />;
  if (!guide) return <div className="p-6">Guide introuvable.</div>;

  const isOwner = access === "owner";

  const Shell = ({ children }: { children: React.ReactNode }) => (
    <div className="p-6 md:p-10 max-w-2xl mx-auto pb-32">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <Link to="/sits" className="hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>
      <h1 className="font-heading text-2xl font-bold mb-1">Guide de la maison</h1>
      {children}
    </div>
  );

  if (access === "pending") {
    return (
      <Shell>
        <div className="mt-6 rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-foreground font-medium">Guide bientôt accessible</p>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            Le propriétaire ouvre le guide 7 jours avant le début de la garde. Vous y trouverez l'adresse exacte,
            les codes d'accès, les contacts utiles et les consignes.
          </p>
          {openDate && (
            <p className="text-sm text-foreground mt-3">
              Ouverture prévue le {openDate.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.
            </p>
          )}
        </div>
      </Shell>
    );
  }

  if (access === "denied") {
    return (
      <Shell>
        <div className="mt-6 rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Ce guide n'est pas accessible avec votre compte. Il est réservé au propriétaire du logement
            et au gardien retenu, à l'approche de la garde.
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <ReadOnlyContext.Provider value={!isOwner}>
    <div className="p-6 md:p-10 max-w-2xl mx-auto pb-32">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <Link
        to="/sits"
        className="hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
        onClick={(e) => {
          if (!dirty) return;
          const ok = window.confirm("Des modifications ne sont pas encore enregistrées. Quitter cette page maintenant ?");
          if (!ok) e.preventDefault();
        }}
      >
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>

      <h1 className="font-heading text-2xl font-bold mb-1">Guide de la maison</h1>
      <p className="text-sm text-muted-foreground mb-3">
        {isOwner
          ? "Ces informations seront partagées avec le gardien une fois la garde confirmée, 7 jours avant le début."
          : "Guide partagé par le propriétaire, en lecture seule."}
      </p>

      {isOwner && localDraftRestored && (
        <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-3" role="status">
          Nous avons retrouvé votre saisie en cours sur cet appareil et l'avons restaurée. Pensez à enregistrer le guide.
        </p>
      )}

      {isOwner && (
        <div className="mb-6 min-h-5">
          <DraftStatus state={draftState} savedAt={localDraftSavedAt} />
          {dirty && draftState !== "saving" && (
            <p className="text-xs text-muted-foreground mt-1">
              Copie locale uniquement, enregistrez le guide pour le partager avec votre gardien.
            </p>
          )}
        </div>
      )}




      {isOwner && houseGuideTip(guide, hasPool) && <AlmaTipLine testId="alma-house-guide">{houseGuideTip(guide, hasPool)}</AlmaTipLine>}

      <Section icon={Home} title="Adresse & accès">
        <Field label="Adresse exacte" value={guide.exact_address} onChange={v => update("exact_address", v)} placeholder="12 rue des Lilas, 75011 Paris" />
        <Field label="Codes d'accès (digicode, portail, boîte à clé...)" value={guide.access_codes} onChange={v => update("access_codes", v)} placeholder="Digicode : 1234A, boîte à clé sous le pot" type="textarea" />
        <Field label="Remise des clés" value={guide.key_instructions} onChange={v => update("key_instructions", v)} placeholder="Clés cachées sous le pot du romarin, ou récupérées chez la gardienne au RDC" type="textarea" />
      </Section>

      <Section icon={Car} title="Stationnement">
        <Field label="Instructions de stationnement" value={guide.parking_instructions} onChange={v => update("parking_instructions", v)} placeholder="Place n°12 au sous-sol, ou stationnement libre rue des Acacias" type="textarea" />
      </Section>

      <Section icon={Wifi} title="WiFi">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Nom du réseau" value={guide.wifi_name} onChange={v => update("wifi_name", v)} placeholder="MaisonDupont_5G" />
          <Field label="Mot de passe" value={guide.wifi_password} onChange={v => update("wifi_password", v)} placeholder="••••••••" />
        </div>
        <Field label="Précisions WiFi" value={guide.wifi_instructions} onChange={v => update("wifi_instructions", v)} placeholder="Box dans le salon, redémarrer en cas de coupure" type="textarea" />
      </Section>

      <Section icon={Phone} title="Contacts utiles">
        <p className="text-xs text-muted-foreground -mt-1">Vétérinaire</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Nom" value={guide.vet_name} onChange={v => update("vet_name", v)} placeholder="Dr. Martin" />
          <Field label="Téléphone" value={guide.vet_phone} onChange={v => update("vet_phone", v)} placeholder="01 23 45 67 89" />
        </div>
        <Field label="Adresse du vétérinaire" value={guide.vet_address} onChange={v => update("vet_address", v)} placeholder="5 avenue Victor Hugo" />

        <p className="text-xs text-muted-foreground mt-3">Contact d'urgence</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Nom" value={guide.emergency_contact_name} onChange={v => update("emergency_contact_name", v)} placeholder="Marie (proche)" />
          <Field label="Téléphone" value={guide.emergency_contact_phone} onChange={v => update("emergency_contact_phone", v)} placeholder="06 12 34 56 78" />
        </div>

        <p className="text-xs text-muted-foreground mt-3">Personne de confiance</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Nom" value={guide.neighbor_name} onChange={v => update("neighbor_name", v)} placeholder="Jean (2ème étage)" />
          <Field label="Téléphone" value={guide.neighbor_phone} onChange={v => update("neighbor_phone", v)} placeholder="06 98 76 54 32" />
        </div>

        <p className="text-xs text-muted-foreground mt-3">Artisans</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Plombier" value={guide.plumber_phone} onChange={v => update("plumber_phone", v)} placeholder="01 23 45 67 89" />
          <Field label="Électricien" value={guide.electrician_phone} onChange={v => update("electrician_phone", v)} placeholder="01 98 76 54 32" />
        </div>
      </Section>

      <Section icon={Info} title="Consignes de la maison">
        <Field label="Instructions détaillées" value={guide.detailed_instructions} onChange={v => update("detailed_instructions", v)}
          placeholder="Fermer les volets le soir, sortir la poubelle le mardi soir..." type="textarea" />
        <Field label="Jours de poubelle" value={guide.trash_days} onChange={v => update("trash_days", v)} placeholder="Mardi et vendredi matin" />
        <Field label="Chauffage / climatisation" value={guide.heating_instructions} onChange={v => update("heating_instructions", v)}
          placeholder="Thermostat dans le couloir, régler à 20°C" type="textarea" />
        <Field label="Notes sur les appareils" value={guide.appliance_notes} onChange={v => update("appliance_notes", v)}
          placeholder="Machine à laver : programme 30°, séchoir interdit pour la laine..." type="textarea" />
      </Section>

      <Section icon={Sprout} title="Plantes">
        <Field label="Arrosage des plantes" value={guide.plants_watering} onChange={v => update("plants_watering", v)}
          placeholder="Plantes du salon : tous les 2 jours. Plantes du balcon : 1 fois par semaine." type="textarea" />
      </Section>

      <Section icon={Mail} title="Courrier">
        <Field label="Gestion du courrier" value={guide.mail_instructions} onChange={v => update("mail_instructions", v)}
          placeholder="Vider la boîte aux lettres tous les 2-3 jours et déposer le courrier sur la console de l'entrée" type="textarea" />
      </Section>

      <Section icon={Ban} title="Zones interdites">
        <Field label="Pièces ou zones à ne pas utiliser" value={guide.forbidden_zones} onChange={v => update("forbidden_zones", v)}
          placeholder="Bureau au 1er étage fermé à clé, cave réservée au propriétaire" type="textarea" />
      </Section>

      <Section icon={MessageSquare} title="Mot d'accueil">
        <Field label="Message personnel pour le gardien" value={guide.owner_message} onChange={v => update("owner_message", v)}
          placeholder="Bienvenue chez nous ! N'hésitez pas à utiliser les épices du placard et le café est offert." type="textarea" />
      </Section>

      {isOwner && (
        <div className="mt-8 rounded-2xl border border-border bg-card p-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-foreground">Publier le guide</p>
            <p className="text-xs text-muted-foreground mt-1">
              Une fois publié, le guide sera visible par le gardien retenu à partir de 7 jours avant le début de la garde.
            </p>
          </div>
          <Switch
            checked={guide.published}
            onCheckedChange={(v) => update("published", v)}
            aria-label="Publier le guide"
          />
        </div>
      )}

      {/* Bloc urgence inline (pas sticky pour éviter le chevauchement avec la barre de sauvegarde) */}
      {(guide.emergency_contact_name || guide.emergency_contact_phone) && (
        <div className="mt-6 rounded-2xl border border-border bg-card px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-foreground truncate">
            Contact urgence : {guide.emergency_contact_name || guide.emergency_contact_phone}
          </p>
          {guide.emergency_contact_phone && (
            <Button asChild size="sm" variant="outline" className="shrink-0">
              <a
                href={`tel:${guide.emergency_contact_phone.replace(/\s/g, '')}`}
                aria-label={`Appeler ${guide.emergency_contact_name || guide.emergency_contact_phone}`}
              >
                Appeler
              </a>
            </Button>
          )}
        </div>
      )}

    </div>
      {isOwner && (
        <div className="fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 md:left-64 bg-card border-t border-border p-4 z-40 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="max-w-2xl mx-auto">
            <Button className="w-full h-12 text-base font-semibold gap-2" onClick={handleSave} disabled={saving}>
              <Save className="h-5 w-5" />
              {saving ? "Enregistrement..." : "Enregistrer le guide"}
            </Button>
          </div>
        </div>
      )}
    </ReadOnlyContext.Provider>
  );

};

export default HouseGuide;
