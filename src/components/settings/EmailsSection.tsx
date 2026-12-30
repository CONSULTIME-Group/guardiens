import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { OUTINGS_FLAG } from "@/lib/outingsFlag";
import { fetchMyOutingAlertPreference, saveMyOutingAlertPreference, type OutingAlertPreference, type OutingAlertRadius } from "@/lib/outingsData";
import { OUTING_ALERT_COPY } from "@/lib/outings";
import { trackEvent } from "@/lib/analytics";
import LoadFailed from "@/components/shared/LoadFailed";
import PushNotificationsSection from "@/components/settings/PushNotificationsSection";
import AdminTeamAlertsSection from "@/components/settings/AdminTeamAlertsSection";
import AlertsSection from "@/components/settings/AlertsSection";
import { ChoiceRow, Group, LINK, Row, Rows, SwitchRow, type Choice } from "@/components/settings/kit";
import { Switch } from "@/components/ui/switch";
import { HOME_RADII, fetchEmailSettings, fetchOpenTracking, saveEmailSettings, saveOpenTracking, type AidRhythm, type EmailSettings, type SitRhythm } from "@/components/settings/emailSettings";

const SAVED = "Réglage enregistré";
const FAILED = "L'enregistrement a échoué. Vérifiez vos réglages, puis réessayez dans un instant.";

const MESSAGE_CHOICES: Choice<string>[] = [
  { value: "30min", label: "Au plus un par demi-heure", short: "Un par demi-heure" },
  { value: "1h", label: "Au plus un par heure", short: "Un par heure" },
  { value: "3h", label: "Au plus un toutes les 3 heures", short: "Un toutes les 3 h" },
  { value: "never", label: "Jamais" },
];
const APPLICATION_CHOICES: Choice<string>[] = [{ value: "on", label: "Tout de suite" }, { value: "off", label: "Jamais" }];
const REMINDER_CHOICES: Choice<string>[] = [{ value: "on", label: "Avant et pendant la garde", short: "Oui" }, { value: "off", label: "Jamais" }];
const SIT_CHOICES: Choice<SitRhythm>[] = [
  { value: "immediate", label: "Dès qu'une annonce paraît", short: "Dès la parution" },
  { value: "weekly", label: "Un seul email, le mercredi", short: "Le mercredi" },
  { value: "none", label: "Jamais" },
];
const AID_CHOICES: Choice<AidRhythm>[] = [{ value: "weekly", label: "Un seul email, le mardi", short: "Le mardi" }, { value: "none", label: "Jamais" }];
const OUTING_CHOICES: Choice<OutingAlertRadius | "none">[] = [
  { value: "quartier", label: "Dans mon quartier" },
  { value: "5", label: "Jusqu'à 5 km" },
  { value: "15", label: "Jusqu'à 15 km" },
  { value: "none", label: "Jamais" },
];
const TIPS_CHOICES: Choice<string>[] = [{ value: "on", label: "De temps en temps", short: "Oui" }, { value: "off", label: "Jamais" }];

export default function EmailsSection({ user, prefs, onSave }: {
  user: any;
  prefs: { email_messages: boolean; email_new_application: boolean; email_reminders: boolean; message_email_delay: string };
  onSave: (updated: Record<string, unknown>) => Promise<void> | void;
}) {
  const outingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
  const [settings, setSettings] = useState<EmailSettings | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [opens, setOpens] = useState<boolean | null>(null);
  const [outing, setOuting] = useState<OutingAlertPreference | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    let current = true;
    setFailed(false);
    void fetchEmailSettings(user.id).then((s) => {
      if (!current) return;
      // Sans les réglages réels, un geste rallumerait des emails coupés.
      if (s) setSettings(s); else setFailed(true);
    });
    void fetchOpenTracking(user.id).then((v) => { if (current) setOpens(v); });
    return () => { current = false; };
  }, [user?.id, attempt]);

  useEffect(() => {
    if (!outingsOpen) return;
    let current = true;
    void fetchMyOutingAlertPreference().then((p) => { if (current && p) setOuting(p); });
    return () => { current = false; };
  }, [outingsOpen]);

  const save = async (patch: Partial<EmailSettings>): Promise<boolean> => {
    if (!settings || saving) return false;
    const previous = settings;
    const next = { ...settings, ...patch };
    setSettings(next);
    setSaving(true);
    const ok = await saveEmailSettings(next);
    setSaving(false);
    if (ok) { toast.success(SAVED); return true; }
    setSettings(previous);
    // Deux écritures : la première a pu passer. L'écran relit l'état réel.
    setAttempt((n) => n + 1);
    toast.error(FAILED);
    return false;
  };

  const saveOuting = async (value: OutingAlertRadius | "none"): Promise<boolean> => {
    if (!outing || saving) return false;
    const previous = outing;
    const next: OutingAlertPreference = value === "none" ? { ...outing, enabled: false } : { enabled: true, radius: value };
    setOuting(next);
    setSaving(true);
    const ok = await saveMyOutingAlertPreference(next);
    setSaving(false);
    if (!ok) { setOuting(previous); toast.error(OUTING_ALERT_COPY.failed); return false; }
    toast.success(OUTING_ALERT_COPY.saved);
    trackEvent("outing_alert_setting_changed", { metadata: { enabled: next.enabled, radius: next.radius } });
    return true;
  };

  const saveOpens = async (value: boolean) => {
    if (saving) return;
    setOpens(value);
    setSaving(true);
    const ok = await saveOpenTracking(user.id, value);
    setSaving(false);
    if (ok) { toast.success(SAVED); return; }
    setOpens(!value);
    toast.error(FAILED);
  };

  const keepExchangesOnly = async () => {
    const ok = await save({ tips: false, sits: "none", aid: "none" });
    if (ok && outing?.enabled) await saveOuting("none");
  };

  const messages = prefs.email_messages ? prefs.message_email_delay : "never";
  const onlyExchanges = !!settings && !settings.tips && settings.sits === "none" && settings.aid === "none" && !outing?.enabled;

  return (
    <div>
      <p className="-mt-3 mb-6 text-base text-foreground/85">Chaque choix est enregistré aussitôt.</p>
      <Group title="Vos échanges">
        <Rows>
          <ChoiceRow name="Messages" choices={MESSAGE_CHOICES} value={messages} off="never"
            onChange={(v) => onSave(v === "never" ? { email_messages: false } : { email_messages: true, message_email_delay: v })} />
          <ChoiceRow name="Candidatures" choices={APPLICATION_CHOICES} value={prefs.email_new_application ? "on" : "off"} off="off"
            onChange={(v) => onSave({ email_new_application: v === "on" })} />
          <ChoiceRow name="Rappels de garde" choices={REMINDER_CHOICES} value={prefs.email_reminders ? "on" : "off"} off="off"
            onChange={(v) => onSave({ email_reminders: v === "on" })} />
        </Rows>
      </Group>

      {failed ? (
        <LoadFailed className="mt-8" what="Vos autres réglages d'emails n'ont pas pu s'afficher." onRetry={() => setAttempt((n) => n + 1)} />
      ) : (
        <>
          <Group title="Près de chez vous" anchor="proximite">
            <AlertsSection user={user} rhythm={settings?.sits ?? null} />
            {settings ? (
              <Rows>
                <ChoiceRow name="Gardes" choices={SIT_CHOICES} value={settings.sits} off="none" disabled={saving}
                  onChange={(v) => void save({ sits: v, morning: v === "immediate" ? (settings.sits === "immediate" ? settings.morning : true) : false })}>
                  {settings.sits !== "none" && (
                    <div className="space-y-2 pb-3 pt-1">
                      {settings.sits === "immediate" && (
                        <Row name="Résumé du matin" hint={`Les annonces de la veille à moins de ${settings.radius} km de chez vous, quand il y en a.`}
                          action={<Switch aria-label="Résumé du matin" checked={settings.morning} disabled={saving} onCheckedChange={(v) => void save({ morning: v })} />} />
                      )}
                      {(settings.sits === "weekly" || settings.morning) && (
                        <label className="flex flex-wrap items-center gap-3 text-base text-foreground">
                          Distance depuis chez vous
                          <select value={settings.radius} disabled={saving} onChange={(e) => void save({ radius: Number(e.target.value) })}
                            className="min-h-11 rounded-lg border border-input bg-background px-3 text-base">
                            {HOME_RADII.map((km) => <option key={km} value={km}>{km} km</option>)}
                          </select>
                        </label>
                      )}
                    </div>
                  )}
                </ChoiceRow>
                <ChoiceRow name="Coups de main" choices={AID_CHOICES} value={settings.aid} off="none" disabled={saving} onChange={(v) => void save({ aid: v })} />
                {outingsOpen && outing && (
                  <ChoiceRow name="Sorties" choices={OUTING_CHOICES} value={outing.enabled ? outing.radius : "none"} off="none" disabled={saving} onChange={(v) => void saveOuting(v)}>
                    {outing.enabled && <p className="pb-2 text-[15px] leading-snug text-muted-foreground">{OUTING_ALERT_COPY.rhythm}</p>}
                  </ChoiceRow>
                )}
              </Rows>
            ) : <p role="status" className="mt-3 text-base text-muted-foreground">Lecture de vos réglages…</p>}
          </Group>

          {settings && (
            <Group title="De la part de Guardiens">
              <Rows>
                <ChoiceRow name="Conseils et rappels d'avis" choices={TIPS_CHOICES} value={settings.tips ? "on" : "off"} off="off" disabled={saving}
                  onChange={(v) => void save({ tips: v === "on" })} />
                {opens !== null && <SwitchRow id="pref-open-tracking" name="Nous dire quels emails vous ouvrez" hint="Nous voyons ainsi ceux qui vous sont utiles. Vos emails arrivent de la même façon avec ou sans ce réglage."
                  checked={opens} disabled={saving} onChange={(v) => void saveOpens(v)} />}
              </Rows>
              {!onlyExchanges && (
                <button type="button" disabled={saving} onClick={() => void keepExchangesOnly()} className={`${LINK} mt-4 min-h-11 text-left`}>
                  Garder seulement mes échanges
                </button>
              )}
              <p className="mt-1 text-[15px] leading-snug text-muted-foreground">Confirmations de garde et sécurité du compte arrivent toujours.</p>
            </Group>
          )}
        </>
      )}

      <PushNotificationsSection />
      <AdminTeamAlertsSection />
    </div>
  );
}
