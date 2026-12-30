import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ChipSelect from "@/components/profile/ChipSelect";
import RadioChipGroup from "@/components/profile/RadioChipGroup";
import { Link } from "@/lib/router-compat";
import LoadFailed from "@/components/shared/LoadFailed";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/analytics";
import { DEPT_NAMES, getDeptCode } from "@/lib/departments";
import {
  EMPTY_VOLUNTEER_AVAILABILITY,
  VOLUNTEER_CAUSES,
  VOLUNTEER_CHECKBOX_LABEL,
  VOLUNTEER_FREQUENCIES,
  VOLUNTEER_NOTIFY_HELP,
  VOLUNTEER_NOTIFY_LABEL,
  VOLUNTEER_NOTIFY_TEXT_VERSION,
  VOLUNTEER_SKILLS,
  VOLUNTEER_WAITING_SENTENCE,
  currentCauses,
  currentSkills,
  volunteerNotifyOpen,
  type VolunteerAvailabilityRow,
} from "@/lib/volunteerAvailability";

interface VolunteerAvailabilityBlockProps {
  /** Identifiant de la personne connectée. */
  userId?: string;
  /** Code postal du profil, sert à préremplir le département. */
  postalCode?: string | null;
  /** Rôle actif, transmis à la mesure. */
  activeRole: "sitter" | "owner";
}

const deptLabel = (code: string) =>
  DEPT_NAMES[code] ? `${code} ${DEPT_NAMES[code]}` : code;

/**
 * Donner de son temps à une association (lot ASSO-5b).
 *
 * Bloc autonome, identique sur les deux profils. Il lit et écrit sa propre
 * ligne dans `volunteer_availability`, en dehors du formulaire de profil :
 * la déclaration reste ainsi strictement hors du barème de complétion.
 * La case email est à part, vide au départ ; la base date l'accord.
 */
const VolunteerAvailabilityBlock = ({
  userId,
  postalCode,
  activeRole,
}: VolunteerAvailabilityBlockProps) => {
  const [row, setRow] = useState<VolunteerAvailabilityRow>(EMPTY_VOLUNTEER_AVAILABILITY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [stored, setStored] = useState(false);
  const notifyOpen = volunteerNotifyOpen();

  const profileDept = useMemo(() => getDeptCode(postalCode ?? null), [postalCode]);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("volunteer_availability")
        .select("available, causes, skills, departments, frequency, notify_email")
        .eq("user_id", userId)
        .maybeSingle();
      if (cancelled) return;
      setFailed(!!error);
      setStored(!!data);
      if (data) {
        setRow({
          available: !!data.available,
          causes: currentCauses(data),
          skills: currentSkills(data.skills),
          departments: data.departments ?? [],
          frequency: data.frequency ?? null,
          notify_email: !!data.notify_email,
        });
      }
      setLoading(false);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const patch = useCallback((partial: Partial<VolunteerAvailabilityRow>) => {
    setRow((prev) => ({ ...prev, ...partial }));
  }, []);

  const onToggleAvailable = (checked: boolean) => {
    patch({
      available: checked,
      ...(checked ? {} : { notify_email: false }),
      departments:
        checked && row.departments.length === 0 && profileDept
          ? [profileDept]
          : row.departments,
    });
  };

  /** Identifiant porté par la session en cours, ou null si elle a expiré (la personne est prévenue). */
  const sessionOwner = async (): Promise<string | null> => {
    if (!userId) return null;
    // La ligne appartient à la personne connectée : on écrit toujours avec
    // l'identifiant porté par la session en cours. Une session expirée est
    // rafraîchie avant l'écriture, sinon la base refuse la ligne.
    let ownerId = userId;
    try {
      const sessionResult = await (supabase as any).auth?.getSession?.();
      let session = sessionResult?.data?.session ?? null;
      if (!session?.user?.id) {
        const refreshed = await (supabase as any).auth?.refreshSession?.();
        session = refreshed?.data?.session ?? null;
      }
      if (session?.user?.id) {
        ownerId = session.user.id as string;
      } else if (sessionResult) {
        toast({
          title: "Session expirée",
          description: "Reconnectez-vous, puis enregistrez à nouveau, votre saisie reste affichée.",
          variant: "destructive",
        });
        return null;
      }
    } catch {
      /* on tente l'écriture avec l'identifiant fourni */
    }
    return ownerId;
  };

  const handleSave = async () => {
    setSaving(true);
    const ownerId = await sessionOwner();
    if (!ownerId) {
      setSaving(false);
      return;
    }

    const { error } = await supabase.from("volunteer_availability").upsert(
      {
        user_id: ownerId,
        available: row.available,
        causes: row.causes,
        skills: row.skills,
        departments: row.departments,
        frequency: row.frequency,
        ...(notifyOpen
          ? { notify_email: row.notify_email, notify_text_version: row.notify_email ? VOLUNTEER_NOTIFY_TEXT_VERSION : null }
          : {}),
      },
      { onConflict: "user_id" },
    );
    setSaving(false);
    if (error) {
      toast({
        title: "Enregistrement à reprendre",
        description: "Réessayez dans un instant, votre saisie reste affichée.",
        variant: "destructive",
      });
      return;
    }
    void trackEvent("volunteer_availability_saved" as any, {
      metadata: {
        active_role: activeRole,
        causes_count: row.causes.length,
        skills_count: row.skills.length,
        notify_email: notifyOpen && row.notify_email,
      },
    });
    setStored(true);
    toast({ title: "Vos réponses sont enregistrées" });
  };

  const handleErase = async () => {
    setSaving(true);
    const ownerId = await sessionOwner();
    if (!ownerId) {
      setSaving(false);
      return;
    }
    const { error } = await supabase.from("volunteer_availability").delete().eq("user_id", ownerId);
    setSaving(false);
    if (error) {
      toast({ title: "Effacement à reprendre", description: "Réessayez dans un instant.", variant: "destructive" });
      return;
    }
    setRow(EMPTY_VOLUNTEER_AVAILABILITY);
    setStored(false);
    toast({ title: "Vos réponses sont effacées" });
  };

  const availableDepts = useMemo(
    () => Object.keys(DEPT_NAMES).filter((c) => !row.departments.includes(c)),
    [row.departments],
  );

  return (
    <section
      className="mt-8 pt-8 border-t border-border"
      aria-labelledby="volunteer-availability-title"
      data-testid="volunteer-availability-block"
    >
      <h3 id="volunteer-availability-title" className="font-heading text-lg font-semibold">
        Donner de mon temps à une association
      </h3>

      {failed ? (
        <LoadFailed what="Vos réponses n'ont pas pu se charger." onRetry={() => setAttempt((n) => n + 1)} />
      ) : (
        <>
          <div className="mt-4 flex items-start gap-3">
            <Checkbox
              id="volunteer-available"
              checked={row.available}
              disabled={loading}
              onCheckedChange={(v) => onToggleAvailable(v === true)}
              className="mt-1"
            />
            <Label htmlFor="volunteer-available" className="text-base leading-6 cursor-pointer">
              {VOLUNTEER_CHECKBOX_LABEL}
            </Label>
          </div>

          {row.available ? (
            <div className="mt-6 grid gap-x-12 gap-y-6 lg:grid-cols-2">
              <div>
                <p id="volunteer-causes-label" className="text-base font-medium mb-2">
                  Qui j'aimerais aider
                </p>
                <ChipSelect
                  options={[...VOLUNTEER_CAUSES]}
                  selected={row.causes}
                  onChange={(v) => patch({ causes: v })}
                  ariaLabelledBy="volunteer-causes-label"
                />
              </div>

              <div>
                <p id="volunteer-skills-label" className="text-base font-medium mb-2">
                  Ce que je peux faire
                </p>
                <ChipSelect
                  options={[...VOLUNTEER_SKILLS]}
                  selected={row.skills}
                  onChange={(v) => patch({ skills: v })}
                  ariaLabelledBy="volunteer-skills-label"
                />
              </div>

              <div>
                <p id="volunteer-frequency-label" className="text-base font-medium mb-2">
                  À quel rythme
                </p>
                <RadioChipGroup
                  options={[...VOLUNTEER_FREQUENCIES]}
                  value={row.frequency ?? ""}
                  onChange={(v) => patch({ frequency: v || null })}
                  ariaLabelledBy="volunteer-frequency-label"
                />
              </div>

              <div>
                <p id="volunteer-departments-label" className="text-base font-medium mb-2">
                  Mes départements
                </p>
                <ChipSelect
                  options={row.departments}
                  selected={row.departments}
                  onChange={(v) => patch({ departments: v })}
                  ariaLabelledBy="volunteer-departments-label"
                  labels={Object.fromEntries(row.departments.map((c) => [c, deptLabel(c)]))}
                />
                <div className="mt-3 max-w-xs">
                  <Select
                    value=""
                    onValueChange={(code) => patch({ departments: [...row.departments, code] })}
                  >
                    <SelectTrigger className="min-h-[44px]" aria-label="Ajouter un département">
                      <SelectValue placeholder="Ajouter un département" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {availableDepts.map((code) => (
                        <SelectItem key={code} value={code}>
                          {deptLabel(code)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {notifyOpen && (
                <div className="flex items-start gap-3 rounded-3xl bg-pastel-sage p-5 text-pastel-sage-ink md:p-7 lg:col-span-2">
                  <Checkbox
                    id="volunteer-notify"
                    checked={row.notify_email}
                    disabled={loading}
                    onCheckedChange={(v) => patch({ notify_email: v === true })}
                    aria-describedby="volunteer-notify-help"
                    className="mt-1 bg-background"
                  />
                  <div>
                    <Label htmlFor="volunteer-notify" className="text-[17px] font-semibold leading-6 cursor-pointer">
                      {VOLUNTEER_NOTIFY_LABEL}
                    </Label>
                    <p id="volunteer-notify-help" className="mt-2 max-w-[62ch] text-base">
                      {VOLUNTEER_NOTIFY_HELP}{" "}
                      <Link to="/confidentialite#aider-une-association" className="underline underline-offset-4">
                        Ce que nous gardons
                      </Link>
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 text-base text-muted-foreground">{VOLUNTEER_WAITING_SENTENCE}</p>
          )}

          {(row.available || stored) && (
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Button type="button" onClick={handleSave} disabled={saving || loading || !userId} className="min-h-[44px]">
                {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" aria-hidden="true" />}
                Enregistrer
              </Button>
              {stored && (
                <button
                  type="button"
                  onClick={handleErase}
                  disabled={saving || loading}
                  className="min-h-[44px] text-base text-primary underline underline-offset-4"
                >
                  Effacer mes réponses
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default VolunteerAvailabilityBlock;
