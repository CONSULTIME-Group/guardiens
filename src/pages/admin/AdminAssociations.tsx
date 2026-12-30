import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { ErrorState } from "@/components/admin/ui";
import { reportAdminReadError } from "@/lib/admin/readError";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  ASSOCIATION_NEEDS_VALUES,
  ASSOCIATION_SPECIES_VALUES,
  ASSOCIATION_TYPE_VALUES,
  associationNeedLabel,
  associationSpeciesLabel,
  associationTypeLabel,
} from "@/lib/associationLabels";
import {
  ASSOCIATION_NEED_DETAIL_VALUES,
  associationNeedDetailLabel,
} from "@/lib/associationLabels";
import type {
  AssociationKeyFigure,
  AssociationNeedDetail,
  AssociationPhoto,
  AssociationPressItem,
} from "@/components/associations/types";
import { ASSOCIATION_CONSENT_SUBJECT, buildConsentEmail } from "@/lib/associationConsentEmail";
import { Archive, Check, Copy, Eye, EyeOff, ImageDown, Mail, PenLine, Send, X } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ContentMenuItem, ContentTable, PANEL } from "@/components/admin/contents/ContentTable";
import { DecisionLine, PILL } from "@/components/admin/contents/GuideRequests";
import { useContentActions } from "@/hooks/useContents";
import { reminderRefusal } from "../../../supabase/functions/_shared/association-consent-email";
import { AssociationCallDialog, type CalledAssociation } from "./_components/associations/AssociationCallDialog";
import { ReminderDialog } from "./_components/associations/ReminderDialog";
import VolunteersTab from "./_components/associations/VolunteersTab";
import { VolunteerAvailabilityCard } from "./_components/dashboard/VolunteerAvailabilityCard";
import AssociationNeedTimeFields from "./_components/associations/AssociationNeedTimeFields";
import LocalActionEditor from "./_components/associations/LocalActionEditor";
import { associationLocalActionReady, isRecentActionConfirmation } from "@/lib/localUsefulActions";

type AssociationRow = {
  id: string;
  slug: string;
  name: string;
  association_type: string;
  city: string;
  postal_code: string | null;
  address?: string | null;
  departement_code: string;
  species: string[];
  description: string;
  needs: string[];
  siren: string | null;
  rna: string | null;
  legal_form: string | null;
  website_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  donation_url: string | null;
  adoption_url: string | null;
  volunteer_url: string | null;
  contact_email: string | null;
  contact_page_url: string | null;
  logo_url: string | null;
  tagline: string | null;
  founded_year: number | null;
  key_figures: AssociationKeyFigure[];
  press: AssociationPressItem[];
  needs_details: AssociationNeedDetail[];
  photos: AssociationPhoto[];
  photo_credit: string | null;
  sources: Array<{ fact?: string; url?: string }>;
  consent_status: string;
  consent_requested_at: string | null;
  consent_granted_at: string | null;
  consent_note: string | null;
  consent_reminded_at: string | null;
  verified_at: string;
  status: string;
  internal_note: string | null;
};

const shortDate = (value: string | null): string =>
  value ? new Intl.DateTimeFormat("fr-FR").format(new Date(value)) : "";

const consentLabel = (row: AssociationRow): string => {
  switch (row.consent_status) {
    case "requested":
      return `Demandé le ${shortDate(row.consent_requested_at)}`;
    case "granted":
      return `Accordé le ${shortDate(row.consent_granted_at)}`;
    case "refused":
      return "Refusé";
    default:
      return "En attente";
  }
};

/** Ce qui est noté après la première demande : une réponse sans accord clair se lit avant tout rappel. */
export const noteAfterRequest = (note: string | null): string => {
  const parts = (note ?? "").split(/\n|\s\|\s/).map((t) => t.trim()).filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : "";
};
const waitingText = (row: AssociationRow): string =>
  [`Demande du ${shortDate(row.consent_requested_at)}`, row.consent_reminded_at ? `rappel du ${shortDate(row.consent_reminded_at)}` : "", row.status !== "published" ? "fiche hors du site" : "", noteAfterRequest(row.consent_note)].filter(Boolean).join(" · ");

const TEXT_FIELDS: Array<{ key: keyof AssociationRow; label: string }> = [
  { key: "slug", label: "Slug" },
  { key: "name", label: "Nom" },
  { key: "city", label: "Ville" },
  { key: "postal_code", label: "Code postal" },
  { key: "address", label: "Adresse postale (lieu ouvert au public uniquement)" },
  { key: "departement_code", label: "Code département" },
  { key: "siren", label: "SIREN" },
  { key: "rna", label: "RNA" },
  { key: "legal_form", label: "Forme juridique" },
  { key: "website_url", label: "Site" },
  { key: "facebook_url", label: "Facebook" },
  { key: "instagram_url", label: "Instagram" },
  { key: "donation_url", label: "Page de dons" },
  { key: "adoption_url", label: "Page adoptions" },
  { key: "volunteer_url", label: "Page bénévolat" },
  { key: "contact_email", label: "Email de contact" },
  { key: "contact_page_url", label: "Page de contact" },
  { key: "logo_url", label: "URL du logo" },
  { key: "tagline", label: "Accroche (120 caractères maximum)" },
  { key: "founded_year", label: "Année de création" },
  { key: "photo_credit", label: "Crédit photo" },
  { key: "verified_at", label: "Vérifiée le (AAAA-MM-JJ)" },
];

export default function AdminAssociations() {
  const [rows, setRows] = useState<AssociationRow[]>([]);
  // Lot ADM18 (lot C AS1) : lecture en échec dite, jamais « Aucune fiche ».
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState<AssociationRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [copying, setCopying] = useState(false);
  const [tab, setTab] = useState<"fiches" | "benevoles">("fiches");
  const [allWaiting, setAllWaiting] = useState(false);
  const [reminding, setReminding] = useState(false);
  const [calling, setCalling] = useState<CalledAssociation | null>(null);
  const [ask, setAsk] = useState<{ title: string; description: string; confirm: string; run: () => unknown } | null>(null);
  const { refresh } = useContentActions();

  const load = async () => {
    const { data, error } = await supabase
      .from("animal_associations" as any)
      .select("*")
      .order("name");
    if (error) reportAdminReadError("Associations : fiches", error);
    setLoadError(!!error);
    setRows(((data as any) ?? []) as AssociationRow[]);
    void refresh();
  };

  useEffect(() => {
    load();
  }, []);

  const editingPhotos: AssociationPhoto[] = useMemo(
    () => (Array.isArray(editing?.photos) ? editing!.photos : []),
    [editing],
  );

  const patch = (values: Partial<AssociationRow>) =>
    setEditing((prev) => (prev ? { ...prev, ...values } : prev));

  const persist = async (id: string, values: Record<string, unknown>, journal?: { action: string; name: string }) => {
    const { error } = await supabase
      .from("animal_associations" as any)
      .update(values as any)
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return false;
    }
    // Lot ADM18 (lot C AS2) : statut et accord photos laissent une ligne au journal.
    if (journal) {
      const { ok } = await logAdminAction({
        action: journal.action,
        targetType: "association",
        targetId: id,
        metadata: { name: journal.name, ...values },
      });
      if (!ok) toast.warning("Enregistré, journal à compléter.");
    }
    await load();
    return true;
  };

  const saveEditing = async () => {
    if (!editing) return;
    const needs = Array.isArray(editing.needs_details) ? editing.needs_details : [];
    // Bloque seulement une action incomplète. Une confirmation ancienne n'empêche pas
    // d'enregistrer la fiche : l'action reste simplement masquée côté membres.
    const incomplete = needs.flatMap((need, i) => need?.local_action?.enabled
      && !associationLocalActionReady(need.local_action, need.url) ? [i + 1] : []);
    if (incomplete.length) {
      toast.error(`Action locale incomplète (besoin ${incomplete.join(", ")}) : titre, commune choisie, période, durée, lien, et savoir-faire ou accueil des débutants.`);
      return;
    }
    const stale = needs.flatMap((need, i) => need?.local_action?.enabled
      && !isRecentActionConfirmation(need.local_action.confirmed_on) ? [i + 1] : []);
    if (stale.length) toast.warning(`Confirmation de plus de 30 jours (besoin ${stale.join(", ")}) : l’action n’est plus proposée aux membres tant qu’elle n’est pas reconfirmée.`);
    setSaving(true);
    const { id, ...values } = editing;
    // Le champ année est saisi en texte : la colonne attend un entier ou rien.
    const raw = (values as any).founded_year;
    (values as any).founded_year =
      raw === "" || raw === null || raw === undefined ? null : Number(raw) || null;
    // L'adresse vide devient NULL : la base la réserve aux lieux ouverts au public.
    (values as any).address = String((values as any).address ?? "").trim() || null;
    const ok = await persist(id, values as any);
    setSaving(false);
    if (ok) {
      toast.success("Fiche enregistrée");
      setEditing(null);
    }
  };

  const recentlyRequested = (row: AssociationRow): boolean => {
    if (!row.consent_requested_at) return false;
    const ageMs = Date.now() - new Date(row.consent_requested_at).getTime();
    return ageMs < 30 * 24 * 60 * 60 * 1000;
  };

  const invokeConsentEmail = async (
    row: AssociationRow,
    payload: Record<string, unknown>,
  ) => {
    const { data, error } = await supabase.functions.invoke("send-association-consent-email", {
      body: { slug: row.slug, ...payload },
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Envoyé à ${(data as any)?.to ?? ""}`);
    await load();
  };


  const copyConsentEmail = async (row: AssociationRow) => {
    const text = buildConsentEmail(row.name, `https://guardiens.fr/associations/${row.slug}`);
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Email copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  const copyPhotos = async (row: AssociationRow) => {
    setCopying(true);
    const { data, error } = await supabase.functions.invoke("copy-association-photos", {
      body: { association_id: row.id },
    });
    setCopying(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Photos copiées : ${(data as any)?.copied ?? 0}`);
    await load();
  };

  const toggleInArray = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const editingFigures: AssociationKeyFigure[] = Array.isArray(editing?.key_figures)
    ? editing!.key_figures
    : [];
  const editingPress: AssociationPressItem[] = Array.isArray(editing?.press) ? editing!.press : [];
  const editingNeeds: AssociationNeedDetail[] = Array.isArray(editing?.needs_details)
    ? editing!.needs_details
    : [];

  const updatePhoto = (index: number, values: Partial<AssociationPhoto>) =>
    patch({
      photos: editingPhotos.map((p, i) => (i === index ? { ...p, ...values } : p)),
    });

  const movePhoto = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= editingPhotos.length) return;
    const copy = [...editingPhotos];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    patch({ photos: copy });
  };

  const askGranted = (row: AssociationRow) => setAsk({
    title: "Enregistrer l'accord photos ?", confirm: "Enregistrer l'accord",
    description: `Photos et logo de « ${row.name} » s'affichent sur le site public dès l'enregistrement. Gardez l'écrit de l'association.`,
    run: () => persist(row.id, { consent_status: "granted", consent_granted_at: new Date().toISOString() }, { action: "association_consent_granted", name: row.name }),
  });
  const askRefused = (row: AssociationRow) => setAsk({
    title: "Enregistrer le refus de l'association ?", confirm: "Enregistrer le refus",
    description: `Photos et logo de « ${row.name} » restent masqués, les initiales s'affichent.`,
    run: () => persist(row.id, { consent_status: "refused" }, { action: "association_consent_refused", name: row.name }),
  });

  /** Les gestes d'une fiche, repliés dans son menu. */
  const rowMenu = (row: AssociationRow) => (
    <>
      <ContentMenuItem icon={<PenLine className="h-4 w-4" />} title="Modifier" text="Textes, besoins, photos, liens" onSelect={() => { setEditing(row); window.scrollTo({ top: 0 }); }} />
      {row.consent_status !== "granted" && <ContentMenuItem icon={<Check className="h-4 w-4" />} title="Accord reçu" text="Photos et logo s'affichent" onSelect={() => askGranted(row)} />}
      {row.consent_status !== "refused" && row.consent_status !== "granted" && <ContentMenuItem icon={<X className="h-4 w-4" />} title="Refus" text="Photos et logo restent masqués" onSelect={() => askRefused(row)} />}
      {row.consent_status === "granted" && <ContentMenuItem icon={<ImageDown className="h-4 w-4" />} title="Copier ses photos chez nous" text="Elles ne dépendent plus de son site" onSelect={() => { if (!copying) void copyPhotos(row); }} />}
      {row.consent_status === "pending" && (
        <>
          {row.contact_email && !recentlyRequested(row) && (
            <ContentMenuItem icon={<Mail className="h-4 w-4" />} title="Envoyer la demande d'accord" text={`À ${row.contact_email}`} onSelect={() => setAsk({
              title: "Envoyer la demande d'accord ?", confirm: "Envoyer",
              description: `Destinataire : ${row.contact_email}. Objet : ${ASSOCIATION_CONSENT_SUBJECT.replace("{name}", row.name)}`,
              run: () => invokeConsentEmail(row, { mode: "send" }),
            })} />
          )}
          <ContentMenuItem icon={<Copy className="h-4 w-4" />} title="Copier la demande d'accord" text="Pour un formulaire de contact" onSelect={() => void copyConsentEmail(row)} />
          <ContentMenuItem icon={<Send className="h-4 w-4" />} title="Noter la demande comme envoyée" text="Faite hors de cette page" onSelect={() => setAsk({
            title: "Noter la demande d'accord comme envoyée ?", confirm: "Noter la demande",
            description: `Accord photos de « ${row.name} » : demande envoyée aujourd'hui.`,
            run: () => persist(row.id, { consent_status: "requested", consent_requested_at: new Date().toISOString() }, { action: "association_consent_requested", name: row.name }),
          })} />
        </>
      )}
      {row.status === "published" && <ContentMenuItem icon={<Send className="h-4 w-4" />} title="Prévenir les volontaires" text="Ceux qui ont demandé un email" onSelect={() => setCalling(row as unknown as CalledAssociation)} />}
      {row.status === "published" ? (
        <ContentMenuItem icon={<EyeOff className="h-4 w-4" />} title="Masquer du site" text="La fiche se remet en un geste" onSelect={() => setAsk({
          title: `Masquer « ${row.name} » ?`, confirm: "Masquer", description: "La fiche quitte le site public et reste ici.",
          run: () => persist(row.id, { status: "draft" }, { action: "association_unpublish", name: row.name }),
        })} />
      ) : (
        <ContentMenuItem icon={<Eye className="h-4 w-4" />} title="Mettre en ligne" text="La fiche apparaît sur le site" onSelect={() => setAsk({
          title: `Mettre « ${row.name} » en ligne ?`, confirm: "Mettre en ligne", description: row.consent_status === "granted" ? "La fiche apparaît sur le site public." : "Son accord n'est pas noté. La fiche apparaît sur le site public, photos et logo masqués.",
          run: () => persist(row.id, { status: "published" }, { action: "association_publish", name: row.name }),
        })} />
      )}
      {row.status !== "archived" && (
        <ContentMenuItem icon={<Archive className="h-4 w-4" />} title="Archiver" text="L'association ne sera plus sollicitée" onSelect={() => setAsk({
          title: "Archiver cette association ?", confirm: "Archiver", description: "La fiche quitte le site public. Vous pourrez la remettre en ligne ensuite.",
          run: () => persist(row.id, { status: "archived" }, { action: "association_archive", name: row.name }),
        })} />
      )}
    </>
  );

  const waiting = rows.filter((r) => r.consent_status === "requested" && r.status !== "archived");
  const tabs = (
    <div className="flex gap-2" role="group" aria-label="Rubrique">
      {([["fiches", "Fiches"], ["benevoles", "Bénévoles"]] as const).map(([key, label]) => (
        <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}
          className={`min-h-11 rounded-full border px-5 text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}>{label}</button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {editing ? <AdminPageHeader title="Associations" /> : tab === "benevoles" ? (
        <>
          <AdminPageHeader title="Associations" />
          <div className="mb-6">{tabs}</div>
          <VolunteersTab />
          <VolunteerAvailabilityCard />
        </>
      ) : (
        <ContentTable
          kind="associations"
          canHide={false}
          action={tabs}
          note={(r) => {
            const row = rows.find((x) => x.id === r.id);
            return row ? `${row.city} · accord photos : ${consentLabel(row).toLowerCase()}` : r.detail;
          }}
          menu={(r) => {
            const row = rows.find((x) => x.id === r.id);
            return row && rowMenu(row);
          }}
        >
          {loadError ? (
            <ErrorState detail="Les fiches n'ont pas pu être lues." onRetry={() => void load()} className="mb-6" />
          ) : waiting.length > 0 && (
            <section className={`${PANEL} mb-6`} aria-label="Accords en attente">
              <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">{waiting.length > 1 ? `${waiting.length} associations sans réponse notée` : "1 association sans réponse notée"}</h2>
              <p className="mt-1 text-base text-foreground">Elles répondent à contact@guardiens.fr. Notez la réponse ici, puis envoyez un seul rappel aux autres.</p>
              <ul className="mt-1 divide-y divide-border">
                {(allWaiting ? waiting : waiting.slice(0, 3)).map((row) => (
                  <DecisionLine key={row.id} title={row.name} text={waitingText(row)}>
                    <Button variant="outline" className={PILL} aria-label={`Accord reçu de ${row.name}`} onClick={() => askGranted(row)}>Accord reçu</Button>
                    <Button variant="outline" className={PILL} aria-label={`Refus de ${row.name}`} onClick={() => askRefused(row)}>Refus</Button>
                  </DecisionLine>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                {waiting.length > 3 ? <button type="button" className="min-h-11 text-base font-semibold text-primary underline-offset-4 hover:underline" aria-expanded={allWaiting} onClick={() => setAllWaiting(!allWaiting)}>{allWaiting ? "Replier" : `Voir les ${waiting.length - 3} suivantes`}</button> : <span />}
                <Button className={PILL} size="sm" disabled={!waiting.some((r) => !reminderRefusal(r))} onClick={() => setReminding(true)}>Préparer le rappel</Button>
              </div>
            </section>
          )}
        </ContentTable>
      )}

      <AlertDialog open={!!ask} onOpenChange={(o) => { if (!o) setAsk(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{ask?.title}</AlertDialogTitle>
            <AlertDialogDescription>{ask?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const a = ask; setAsk(null); void a?.run(); }}>{ask?.confirm}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {calling && <AssociationCallDialog association={calling} onClose={() => setCalling(null)} />}
      {reminding && <ReminderDialog rows={waiting} onClose={() => setReminding(false)} onSent={load} />}

      {editing && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <h2 className="font-semibold text-foreground">Édition : {editing.name}</h2>

            <div className="grid gap-3 md:grid-cols-2">
              {TEXT_FIELDS.map((field) => (
                <label key={String(field.key)} className="text-sm space-y-1">
                  <span className="text-muted-foreground">{field.label}</span>
                  <Input
                    value={(editing[field.key] as string) ?? ""}
                    onChange={(e) => patch({ [field.key]: e.target.value } as any)}
                  />
                </label>
              ))}
              <label className="text-sm space-y-1">
                <span className="text-muted-foreground">Type</span>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={editing.association_type}
                  onChange={(e) => patch({ association_type: e.target.value })}
                >
                  {ASSOCIATION_TYPE_VALUES.map((v) => (
                    <option key={v} value={v}>
                      {associationTypeLabel(v)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="text-sm space-y-1 block">
              <span className="text-muted-foreground">Présentation</span>
              <Textarea
                rows={8}
                value={editing.description ?? ""}
                onChange={(e) => patch({ description: e.target.value })}
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Espèces accueillies</p>
                <div className="space-y-1">
                  {ASSOCIATION_SPECIES_VALUES.map((v) => (
                    <label key={v} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={editing.species?.includes(v)}
                        onCheckedChange={() =>
                          patch({ species: toggleInArray(editing.species ?? [], v) })
                        }
                      />
                      {associationSpeciesLabel(v)}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Besoins du moment</p>
                <div className="space-y-1">
                  {ASSOCIATION_NEEDS_VALUES.map((v) => (
                    <label key={v} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={editing.needs?.includes(v)}
                        onCheckedChange={() => patch({ needs: toggleInArray(editing.needs ?? [], v) })}
                      />
                      {associationNeedLabel(v)}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Photos</p>
              {editingPhotos.map((photo, index) => (
                <div key={index} className="rounded-lg border border-border p-3 space-y-2">
                  <Input
                    value={photo.url}
                    placeholder="URL de la photo"
                    onChange={(e) => updatePhoto(index, { url: e.target.value })}
                  />
                  <Input
                    value={photo.alt ?? ""}
                    placeholder="Texte alternatif"
                    onChange={(e) => updatePhoto(index, { alt: e.target.value })}
                  />
                  <Input
                    value={photo.source_page_url ?? ""}
                    placeholder="Page source"
                    onChange={(e) => updatePhoto(index, { source_page_url: e.target.value })}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">
                      {photo.hosting === "storage" ? "Notre stockage" : "Site de l'association"}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={() => movePhoto(index, -1)}>
                      Monter
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => movePhoto(index, 1)}>
                      Descendre
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        patch({ photos: editingPhotos.filter((_, i) => i !== index) })
                      }
                    >
                      Retirer
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  patch({
                    photos: [
                      ...editingPhotos,
                      { url: "", alt: "", source_page_url: "", hosting: "external" },
                    ],
                  })
                }
              >
                Ajouter une photo
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Chiffres clés</p>
              {editingFigures.map((figure, index) => (
                <div key={index} className="rounded-lg border border-border p-3 space-y-2">
                  <Input
                    value={figure.value ?? ""}
                    placeholder="Valeur"
                    onChange={(e) =>
                      patch({
                        key_figures: editingFigures.map((f, i) =>
                          i === index ? { ...f, value: e.target.value } : f,
                        ),
                      })
                    }
                  />
                  <Input
                    value={figure.label ?? ""}
                    placeholder="Libellé"
                    onChange={(e) =>
                      patch({
                        key_figures: editingFigures.map((f, i) =>
                          i === index ? { ...f, label: e.target.value } : f,
                        ),
                      })
                    }
                  />
                  <Input
                    value={figure.year ?? ""}
                    placeholder="Année"
                    onChange={(e) =>
                      patch({
                        key_figures: editingFigures.map((f, i) =>
                          i === index ? { ...f, year: e.target.value } : f,
                        ),
                      })
                    }
                  />
                  <Input
                    value={figure.source_url ?? ""}
                    placeholder="URL de la source"
                    onChange={(e) =>
                      patch({
                        key_figures: editingFigures.map((f, i) =>
                          i === index ? { ...f, source_url: e.target.value } : f,
                        ),
                      })
                    }
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      patch({ key_figures: editingFigures.filter((_, i) => i !== index) })
                    }
                  >
                    Retirer
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  patch({
                    key_figures: [
                      ...editingFigures,
                      { value: "", label: "", year: "", source_url: "" },
                    ],
                  })
                }
              >
                Ajouter un chiffre clé
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Revue de presse</p>
              {editingPress.map((article, index) => (
                <div key={index} className="rounded-lg border border-border p-3 space-y-2">
                  <Input
                    value={article.media ?? ""}
                    placeholder="Média"
                    onChange={(e) =>
                      patch({
                        press: editingPress.map((a, i) =>
                          i === index ? { ...a, media: e.target.value } : a,
                        ),
                      })
                    }
                  />
                  <Input
                    value={article.title ?? ""}
                    placeholder="Titre"
                    onChange={(e) =>
                      patch({
                        press: editingPress.map((a, i) =>
                          i === index ? { ...a, title: e.target.value } : a,
                        ),
                      })
                    }
                  />
                  <Input
                    value={article.date ?? ""}
                    placeholder="Date (AAAA-MM-JJ)"
                    onChange={(e) =>
                      patch({
                        press: editingPress.map((a, i) =>
                          i === index ? { ...a, date: e.target.value } : a,
                        ),
                      })
                    }
                  />
                  <Input
                    value={article.url ?? ""}
                    placeholder="URL de l'article"
                    onChange={(e) =>
                      patch({
                        press: editingPress.map((a, i) =>
                          i === index ? { ...a, url: e.target.value } : a,
                        ),
                      })
                    }
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => patch({ press: editingPress.filter((_, i) => i !== index) })}
                  >
                    Retirer
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  patch({ press: [...editingPress, { media: "", title: "", date: "", url: "" }] })
                }
              >
                Ajouter un article
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Détail des besoins</p>
              {editingNeeds.map((need, index) => (
                <div key={index} className="rounded-lg border border-border p-3 space-y-2">
                  <select
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    value={need.need ?? "benevoles"}
                    onChange={(e) =>
                      patch({
                        needs_details: editingNeeds.map((n, i) =>
                          i === index ? { ...n, need: e.target.value } : n,
                        ),
                      })
                    }
                  >
                    {ASSOCIATION_NEED_DETAIL_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {associationNeedDetailLabel(v)}
                      </option>
                    ))}
                  </select>
                  <Textarea
                    rows={2}
                    value={need.detail ?? ""}
                    placeholder="Détail du besoin"
                    onChange={(e) =>
                      patch({
                        needs_details: editingNeeds.map((n, i) =>
                          i === index ? { ...n, detail: e.target.value } : n,
                        ),
                      })
                    }
                  />
                  <AssociationNeedTimeFields
                    need={need}
                    onChange={(changes) =>
                      patch({ needs_details: editingNeeds.map((n, i) => (i === index ? { ...n, ...changes } : n)) })
                    }
                  />
                  <Input
                    value={need.url ?? ""}
                    placeholder="URL de l'association"
                    onChange={(e) =>
                      patch({
                        needs_details: editingNeeds.map((n, i) =>
                          i === index ? { ...n, url: e.target.value } : n,
                        ),
                      })
                    }
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      patch({ needs_details: editingNeeds.filter((_, i) => i !== index) })
                    }
                  >
                    Retirer
                  </Button>
                  <LocalActionEditor index={index} value={need.local_action} onChange={local_action => setEditing(current => current ? {
                    ...current, needs_details: current.needs_details.map((n, i) => i === index ? { ...n, local_action } : n),
                  } : current)} />
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  patch({
                    needs_details: [
                      ...editingNeeds,
                      { need: "benevoles", detail: "", url: "" },
                    ],
                  })
                }
              >
                Ajouter un besoin détaillé
              </Button>
            </div>

            <label className="text-sm space-y-1 block">
              <span className="text-muted-foreground">Note interne</span>
              <Textarea
                rows={3}
                value={editing.internal_note ?? ""}
                onChange={(e) => patch({ internal_note: e.target.value })}
              />
            </label>

            <label className="text-sm space-y-1 block">
              <span className="text-muted-foreground">Note sur l'accord</span>
              <Textarea
                rows={2}
                value={editing.consent_note ?? ""}
                onChange={(e) => patch({ consent_note: e.target.value })}
              />
            </label>

            <div className="flex gap-2">
              <Button onClick={saveEditing} disabled={saving}>
                Enregistrer
              </Button>
              <Button variant="outline" onClick={() => setEditing(null)}>
                Fermer
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
