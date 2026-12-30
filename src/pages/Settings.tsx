import LoadFailed from "@/components/shared/LoadFailed";
import { saveOrWarn } from "@/lib/checkedWrite";
import { buildAccountExport } from "@/lib/accountExport";
import { getRecoveryRedirectUrl } from "@/lib/authRedirect";
import { fetchMyProfile } from "@/lib/myProfile";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { applicationStillCommits } from "../../supabase/functions/_shared/active-commitments";
import { useState, useEffect, useMemo, useRef } from "react";
import BlockedMembersCard from "@/components/settings/BlockedMembersCard";
import { Link, useSearchParams } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GradeSettingRow from "@/components/keys/GradeSettingRow";
import RewardsSettingRows from "@/components/keys/RewardsSettingRows";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Eye, EyeOff, AlertTriangle, Loader2, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";
import ActiveRolesSection from "@/components/settings/ActiveRolesSection";
import IdentityVerificationSection from "@/components/settings/IdentityVerificationSection";
import ProVerificationSection from "@/components/settings/ProVerificationSection";
import EmailsSection from "@/components/settings/EmailsSection";
import OwnerPitchSection from "@/components/settings/OwnerPitchSection";
import SitterEmergencyCardCompact from "@/components/dashboard/sitter/SitterEmergencyCardCompact";
import { useProfileReputation } from "@/hooks/useProfileReputation";
import { useTheme } from "@/contexts/ThemeContext";
import { getPasswordStrength, validateStrongPassword } from "@/lib/passwordStrength";
import { useAlmaFrequency, type AlmaFrequency } from "@/hooks/useAlmaFrequency";
import { useAlmaHidden } from "@/hooks/useAlmaHidden";
import InstallAppSection from "@/components/settings/InstallAppSection";
import { useIsMobile } from "@/hooks/use-mobile";
import { Group, LINK, RadioList, Row, Rows, SwitchRow, type Choice } from "@/components/settings/kit";
import { RUBRICS, SIDE_RUBRICS, resolveSection, rubricLabel, type RubricId } from "@/components/settings/rubrics";
import doorScene from "@/assets/welcome/univers-gardes-300.webp";

interface NotifPrefs {
  email_new_application: boolean;
  email_messages: boolean;
  email_reminders: boolean;
  message_email_delay: string;
  profile_visibility: string;
  /** Lot RGPD1 : choix de visibilité vu ou modifié. */
  profile_visibility_seen_at?: string | null;
  show_last_seen: boolean;
  /** Lot CGU11 : faux = opposition à toute mise en avant (CGU 11, article 12 bis.6). */
  content_highlight: boolean;
}

const defaultPrefs: NotifPrefs = {
  email_new_application: true,
  email_messages: true,
  email_reminders: true,
  message_email_delay: "30min",
  profile_visibility: "all",
  show_last_seen: true,
  content_highlight: true,
};

type SecurityPartId = "password" | "sessions" | "identity" | "pro";
const SECURITY_PARTS: ReadonlyArray<{ id: SecurityPartId; label: string }> = [
  { id: "password", label: "Mot de passe" },
  { id: "sessions", label: "Autres appareils" },
  { id: "identity", label: "Votre identité" },
  { id: "pro", label: "Activité avec les animaux" },
];

/** Ce qui retient un compte : une garde prévue, ou une candidature ouverte. */
interface Commitment { kind: "sit" | "application"; sitId: string; start: string | null; end: string | null; city: string | null }

const Settings = () => {
  const { user, activeRole, logout } = useAuth();
  const profileHref = (user?.role === "both" ? activeRole : user?.role) === "owner" ? "/owner-profile" : "/profile";
  const [prefs, setPrefs] = useState<NotifPrefs>(defaultPrefs);
  const [loading, setLoading] = useState(true);
  const [prefsFailed, setPrefsFailed] = useState(false);
  const [prefsAttempt, setPrefsAttempt] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const isMobile = useIsMobile();
  // Lot PAR2 : l'adresse suit la section (retour du téléphone, rechargement,
  // partage). Sur téléphone, sans section dans l'adresse, la liste s'affiche.
  // Lot REG2 : six rubriques. Une ancienne adresse ouvre la rubrique qui l'a reprise.
  const sectionParam = searchParams.get("section") || searchParams.get("tab");
  const { rubric, group: formerGroup } = resolveSection(sectionParam);
  const activeSection: RubricId = rubric ?? "account";
  const showSectionList = isMobile && !rubric;
  // Lot PAR4 : Identité et sécurité s'ouvre sur un sommaire, chaque sujet a sa page.
  const focusParam = searchParams.get("focus");
  // Les liens d'invitation à vérifier son identité (?section=security&src=…)
  // ouvrent la page Identité, comme avant le sommaire.
  const securityPart = SECURITY_PARTS.find((part) => part.id === focusParam)?.id
    ?? (searchParams.get("src") ? "identity" : null);
  const openSecurityPart = (part: SecurityPartId | null) =>
    setSearchParams(part ? { section: "security", focus: part } : { section: "security" });
  const setActiveSection = (id: RubricId) => {
    setSearchParams({ section: id });
    window.scrollTo?.(0, 0);
  };

  // Une adresse d'avant mène à son groupe : le titre reçoit le focus, donc la vue.
  const focusedGroup = useRef<string | null>(null);
  useEffect(() => {
    if (loading || !formerGroup || focusedGroup.current === sectionParam) return;
    const title = document.getElementById(`reglages-${formerGroup}`);
    if (!title) return;
    focusedGroup.current = sectionParam;
    title.focus({ preventScroll: true });
    // Titre près du haut, sous la barre du site.
    window.scrollTo?.(0, Math.max(0, title.getBoundingClientRect().top + window.scrollY - 88));
  }, [loading, formerGroup, sectionParam]);

  // Ce que la liste des rubriques dit de l'état du compte.
  const [city, setCity] = useState<string | null>(null);
  useEffect(() => {
    if (!user?.id) return;
    let current = true;
    void fetchMyProfile(user.id).then(({ data }) => { if (current) setCity(((data as any)?.city as string | null) || null); });
    return () => { current = false; };
  }, [user?.id]);

  // Account
  const [newEmail, setNewEmail] = useState("");
  const [currentPasswordForEmail, setCurrentPasswordForEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  // Deletion
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [commitments, setCommitments] = useState<Commitment[]>([]);

  // Export
  const [exporting, setExporting] = useState(false);

  // Logout other sessions
  const [signingOutOthers, setSigningOutOthers] = useState(false);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setPrefsFailed(false);
      const { data, error } = await supabase.from("notification_preferences").select("*").eq("user_id", user.id).maybeSingle();
      // Sans les réglages réels, toucher un interrupteur enregistrerait les valeurs par défaut.
      if (error) { setPrefsFailed(true); setLoading(false); return; }
      if (!data) setPrefs(defaultPrefs);
      else {
        setPrefs({
          email_new_application: data.email_new_application,
          email_messages: data.email_messages,
          email_reminders: data.email_reminders,
          message_email_delay: data.message_email_delay,
          profile_visibility: data.profile_visibility,
          show_last_seen: data.show_last_seen,
          content_highlight: data.content_highlight !== false,
        });
      }
      setLoading(false);
    };
    load();
  }, [user, prefsAttempt]);

  // Active commitments check (sits & applications), for the deletion safeguard
  useEffect(() => {
    if (!user) return;
    (async () => {
      const [ownerSits, sitterApps] = await Promise.all([
        supabase
          .from("sits")
          .select("id, start_date, end_date, city")
          .eq("user_id", user.id)
          .in("status", ["confirmed", "in_progress"]),
        supabase.rpc("get_my_applications"),
      ]);
      // Lecture en échec : le serveur refait ce contrôle avant tout effacement.
      if (ownerSits.error || sitterApps.error) return;
      const rows: Commitment[] = ((ownerSits.data as any[]) ?? []).map((sit) => ({ kind: "sit" as const, sitId: sit.id, start: sit.start_date, end: sit.end_date, city: sit.city ?? null }));
      for (const a of (sitterApps.data as any[]) ?? []) {
        if (!applicationStillCommits(a.status, a.sit_status)) continue;
        rows.push({ kind: a.status === "accepted" ? "sit" : "application", sitId: a.sit_id, start: a.sit_start_date ?? null, end: a.sit_end_date ?? null, city: a.sit_city ?? null });
      }
      // La garde la plus proche d'abord, les candidatures ensuite.
      rows.sort((x, y) => (x.kind === y.kind ? (x.start ?? "9").localeCompare(y.start ?? "9") : x.kind === "sit" ? -1 : 1));
      setCommitments(rows);
    })();
  }, [user]);

  const savePrefs = async (updated: Partial<NotifPrefs>) => {
    if (!user) return;
    const previousPrefs = prefs;
    const newPrefs = { ...prefs, ...updated };
    setPrefs(newPrefs);
    const { error } = await supabase
      .from("notification_preferences")
      .upsert({ user_id: user.id, ...newPrefs, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    // Lot PAR1 : l'écran dit l'état réel. Échec = retour à l'ancien réglage.
    if (error) {
      setPrefs(previousPrefs);
      toast.error("L'enregistrement a échoué. Vérifiez vos réglages, puis réessayez dans un instant.");
    } else {
      toast.success("Réglage enregistré");
    }
  };

  const handleEmailChange = async () => {
    if (!newEmail || !currentPasswordForEmail || !user?.email) {
      toast.error("Veuillez renseigner votre mot de passe actuel.");
      return;
    }
    // Reauth
    const { error: reauthErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPasswordForEmail,
    });
    if (reauthErr) {
      toast.error("Mot de passe actuel incorrect.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Un email de confirmation a été envoyé à votre nouvelle adresse.");
      setNewEmail("");
      setCurrentPasswordForEmail("");
    }
  };

  const handlePasswordChange = async () => {
    if (!user?.email) return;
    if (!currentPassword) {
      toast.error("Veuillez saisir votre mot de passe actuel.");
      return;
    }
    const validationErr = validateStrongPassword(newPassword);
    if (validationErr) { toast.error(validationErr); return; }
    if (newPassword !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }
    const { error: reauthErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });
    if (reauthErr) {
      toast.error("Mot de passe actuel incorrect.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast.error(error.message);
    else {
      toast.success("Mot de passe mis à jour.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleSignOutOtherDevices = async () => {
    setSigningOutOthers(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: "others" });
      if (error) throw error;
      toast.success("Vous êtes déconnecté de tous vos autres appareils.");
    } catch {
      toast.error("Erreur lors de la déconnexion.");
    }
    setSigningOutOthers(false);
  };

  const handleExport = async () => {
    if (!user) return;
    setExporting(true);
    try {
      const exportData = await buildAccountExport(user.id!);
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `guardiens-export-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Export terminé !");
    } catch {
      toast.error("Votre export n'a pas pu être préparé en entier, aucun fichier n'a été créé. Réessayez dans un instant.");
    }
    setExporting(false);
  };

  const handleDeleteAccount = async () => {
    if (!user || deleteConfirm !== "SUPPRIMER") return;
    setDeleting(true);
    setDeleteStatus(null);
    try {
      const { data, error } = await supabase.functions.invoke("self-delete-account", { body: {} });
      if (error || (data as any)?.error) {
        throw new Error((data as any)?.error || error?.message || "Suppression impossible");
      }
      const successMsg = "Compte supprimé. Vous allez être déconnecté.";
      setDeleteStatus({ type: "success", message: successMsg });
      toast.success(successMsg);
      setDeleteConfirm("");
      setTimeout(async () => {
        await supabase.auth.signOut();
        window.location.href = "/";
      }, 1500);
    } catch (e: any) {
      const errorMsg = e?.message
        ? `Échec de la suppression : ${e.message}`
        : "Échec de la suppression. Veuillez réessayer dans un instant.";
      setDeleteStatus({ type: "error", message: errorMsg });
      toast.error(errorMsg);
    } finally {
      setDeleting(false);
    }
  };


  if (loading) {
    return <div className="p-6 md:p-10 text-center text-muted-foreground py-20">Chargement...</div>;
  }

  const owns = user?.role !== "sitter";
  const sits = user?.role !== "owner";
  const rubricState: Partial<Record<RubricId, string>> = {
    account: user?.email ?? "Email, photo de profil",
    security: user?.identityVerified ? "Votre pièce est validée, mot de passe" : "Identité à vérifier, mot de passe",
    spaces: owns && sits ? "Je fais garder et je garde" : owns ? "Je fais garder" : "Je garde",
    notifications: "Messages, annonces, coups de main",
    privacy: prefsFailed ? "Qui voit votre fiche, vos données"
      : prefs.profile_visibility === "all" ? "Fiche visible par tous"
      : prefs.profile_visibility === "members" ? "Fiche visible par les membres connectés"
      : "Fiche visible par les membres vérifiés",
    installation: "Écran d'accueil, couleurs, présence d'Alma",
  };
  const who = [user?.firstName, city].filter(Boolean).join(", ");

  const renderSection = (id: RubricId) => {
    if (prefsFailed && (id === "notifications" || id === "privacy")) {
      return <LoadFailed what="Vos réglages n'ont pas pu s'afficher." onRetry={() => setPrefsAttempt((n) => n + 1)} />;
    }
    switch (id) {
      case "account": return <AccountSection
        user={user} who={who}
        profileHref={profileHref}
        newEmail={newEmail} setNewEmail={setNewEmail}
        currentPasswordForEmail={currentPasswordForEmail} setCurrentPasswordForEmail={setCurrentPasswordForEmail}
        onSubmitEmail={handleEmailChange}
      />;
      case "security": return securityPart === null ? (
        <SecurityHub user={user} onOpen={openSecurityPart} onSignOutOthers={handleSignOutOtherDevices} signingOutOthers={signingOutOthers} />
      ) : securityPart === "identity" ? (
        <IdentityVerificationSection user={user} />
      ) : securityPart === "pro" ? (
        <ProVerificationSection user={user} />
      ) : <SecuritySection
        part={securityPart}
        user={user}
        currentPassword={currentPassword} setCurrentPassword={setCurrentPassword}
        newPassword={newPassword} setNewPassword={setNewPassword}
        confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword}
        showCurrent={showCurrent} setShowCurrent={setShowCurrent}
        showNew={showNew} setShowNew={setShowNew}
        onSubmit={handlePasswordChange}
        onSignOutOthers={handleSignOutOtherDevices}
        signingOutOthers={signingOutOthers}
      />;
      case "spaces": return (
        <>
          <ActiveRolesSection />
          {/* Lot REG1 : un réglage réservé à un espace se montre à qui a cet espace. */}
          {owns && <OwnerPitchSection user={user} />}
          {sits && <EmergencySection user={user} />}
          <Group title="Guardiens est gratuit" anchor="gratuite"><Link to="/tarifs" className={`${LINK} mt-1 inline-flex min-h-11 items-center`}>Voir nos engagements</Link></Group>
        </>
      );
      case "notifications": return <EmailsSection user={user} prefs={prefs} onSave={(u) => savePrefs(u as Partial<NotifPrefs>)} />;
      case "privacy": return (
        <>
          <PrivacySection prefs={prefs} onSave={savePrefs} />
          <DataSection onExport={handleExport} exporting={exporting} />
        </>
      );
      case "installation": return <><InstallAppSection /><ThemeSection /><AlmaSection /></>;
      case "help": return <HelpSection />;
      case "danger": return <DangerSection
        commitments={commitments}
        sitter={sits}
        onExport={handleExport} exporting={exporting}
        onRequestDelete={() => setDeleteOpen(true)}
      />;
    }
  };

  const sideLinks = (compact: boolean) => (
    <div className={`flex flex-col items-start ${compact ? "mt-4" : "mt-8"}`}>
      {SIDE_RUBRICS.map((s) => (
        <button key={s.id} type="button" onClick={() => setActiveSection(s.id)} aria-current={compact && activeSection === s.id ? "page" : undefined}
          className={`min-h-11 text-left text-base underline underline-offset-4 ${s.id === "danger" ? "order-last text-muted-foreground" : "text-primary"} ${compact && activeSection === s.id ? "font-semibold" : ""}`}>
          {s.label}
        </button>
      ))}
      <button type="button" onClick={() => { void Promise.resolve(logout()).catch(() => { toast.error("La déconnexion a échoué. Réessayez."); }); }}
        className="min-h-11 text-left text-base text-primary underline underline-offset-4">Se déconnecter</button>
    </div>
  );
  const partOpen = activeSection === "security" && securityPart !== null;

  return (
    <div className="min-h-screen bg-background">
      <Head>
        <title>Paramètres, Guardiens</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mx-auto max-w-6xl px-5 pb-24 pt-5 md:px-8 md:py-10">
        <div className="md:grid md:grid-cols-[270px_minmax(0,1fr)] md:gap-14">
          {/* Ordinateur : les rubriques restent à gauche. */}
          <aside className="hidden md:block">
            <div className="sticky top-6">
              <p className="font-heading text-3xl font-bold">Paramètres</p>
              {who && <p className="mt-1 text-base text-muted-foreground">{who}</p>}
              <nav aria-label="Rubriques des paramètres" className="mt-4 divide-y divide-border border-y border-border">
                {RUBRICS.map((s) => (
                  <button key={s.id} type="button" onClick={() => setActiveSection(s.id)} aria-current={activeSection === s.id ? "page" : undefined}
                    className={`flex min-h-12 w-full items-center text-left text-base ${activeSection === s.id ? "font-semibold text-primary" : "text-foreground hover:text-primary"}`}>
                    {s.label}
                  </button>
                ))}
              </nav>
              {sideLinks(true)}
            </div>
          </aside>

          {showSectionList ? (
            <div data-testid="settings-section-list" className="md:hidden">
              <div className="flex items-end justify-between gap-3">
                <div className="pb-1">
                  <h1 className="font-heading text-3xl font-bold leading-tight">Paramètres</h1>
                  {who && <p className="mt-1.5 text-base text-muted-foreground">{who}</p>}
                </div>
                <img src={doorScene} alt="" width={132} height={130} className="h-[118px] w-[132px] shrink-0 object-contain dark:rounded-2xl dark:opacity-90" />
              </div>
              <nav aria-label="Rubriques des paramètres" className="mt-3 divide-y divide-border border-y border-border">
                {RUBRICS.map((s) => (
                  <button key={s.id} type="button" onClick={() => setActiveSection(s.id)} className="flex min-h-[80px] w-full items-center justify-between gap-3.5 py-3 text-left">
                    <span className="min-w-0">
                      <span className="block text-lg font-semibold leading-snug text-foreground">{s.label}</span>
                      <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground [overflow-wrap:anywhere]">{rubricState[s.id]}</span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </button>
                ))}
              </nav>
              {sideLinks(false)}
            </div>
          ) : (
            <main className="min-w-0 max-w-[780px]" data-settings-main>
              {partOpen ? (
                <button type="button" data-testid="security-back" onClick={() => openSecurityPart(null)}
                  className="mb-1 inline-flex min-h-11 items-center gap-1 text-base font-medium text-primary">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />{rubricLabel("security")}
                </button>
              ) : (
                <button type="button" data-testid="settings-back-to-list" onClick={() => { setSearchParams({}); window.scrollTo?.(0, 0); }}
                  className="mb-1 inline-flex min-h-11 items-center gap-1 text-base font-medium text-primary md:hidden">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />Paramètres
                </button>
              )}
              <h1 className="mb-5 font-heading text-[28px] font-bold leading-tight md:text-3xl">
                {partOpen ? SECURITY_PARTS.find((p) => p.id === securityPart)!.label : activeSection === "danger" ? "Pause ou suppression" : rubricLabel(activeSection)}
              </h1>
              {renderSection(activeSection)}
            </main>
          )}
        </div>
      </div>

      {/* Modal suppression */}
      <Dialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (deleting) return;
          setDeleteOpen(open);
          if (!open) setDeleteStatus(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Supprimer mon compte</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              En confirmant, votre compte est <strong>immédiatement anonymisé</strong>. Sont effacés : votre profil (nom, biographie, coordonnées), vos photos, vos documents d'identité et professionnels, vos logements, vos animaux et vos préférences. Sont conservés sous forme anonymisée, sans lien avec une personne identifiable : vos avis, vos messages et vos conversations, afin de préserver l'intégrité des échanges entre membres et du système d'évaluation. Votre adresse email redevient utilisable pour une nouvelle inscription. Cette action est <strong>irréversible</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label className="text-sm">
              Tapez <span className="font-bold">SUPPRIMER</span> pour confirmer
            </Label>
            <Input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="SUPPRIMER"
              disabled={deleting || deleteStatus?.type === "success"}
            />
          </div>
          {deleting && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground/80"
            >
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Suppression en cours…
            </div>
          )}
          {deleteStatus && (
            <div
              role={deleteStatus.type === "error" ? "alert" : "status"}
              aria-live="polite"
              className={
                deleteStatus.type === "success"
                  ? "flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-foreground"
                  : "flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-foreground"
              }
            >
              {deleteStatus.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 mt-0.5 text-success" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 mt-0.5 text-destructive" aria-hidden="true" />
              )}
              <span>{deleteStatus.message}</span>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setDeleteOpen(false);
                setDeleteStatus(null);
              }}
              disabled={deleting}
            >
              {deleteStatus?.type === "success" ? "Fermer" : "Revenir"}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={
                deleteConfirm !== "SUPPRIMER" ||
                deleting ||
                deleteStatus?.type === "success" ||
                commitments.length > 0
              }
              aria-busy={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />
                  Suppression en cours…
                </>
              ) : deleteStatus?.type === "success" ? (
                "Compte supprimé"
              ) : (
                "Supprimer définitivement"

              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* ───────── Sub-sections ───────── */

/**
 * Lot REG1 : 483 membres actifs sont entrés par Google, sans mot de passe
 * (30/12/2026), alors que changer d'email ou de mot de passe demande l'actuel.
 * Ils en créent un par le lien de réinitialisation, envoyé à leur adresse.
 */
const GooglePasswordNotice = ({ email }: { email?: string | null }) => {
  const [googleOnly, setGoogleOnly] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    let current = true;
    supabase.auth.getUser().then(({ data }) => {
      const providers = (data?.user?.identities ?? []).map((i) => i.provider);
      if (current) setGoogleOnly(providers.includes("google") && !providers.includes("email"));
    }).catch(() => { /* sans réponse, le formulaire habituel reste seul */ });
    return () => { current = false; };
  }, []);
  if (!googleOnly || !email) return null;
  const send = async () => {
    setSending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: getRecoveryRedirectUrl() });
    setSending(false);
    if (error) { toast.error("Le lien n'est pas parti. Réessayez dans quelques minutes."); return; }
    setSent(true);
  };
  return (
    <div data-testid="google-password-notice" className="space-y-3 border-l-2 border-primary/30 pl-4">
      <p className="text-base font-semibold">Vous entrez avec Google</p>
      {sent ? (
        <p role="status" className="text-base leading-relaxed">
          Un lien est parti à {email}. Ouvrez-le pour choisir votre mot de passe, puis revenez ici.
        </p>
      ) : (
        <>
          <p className="text-base leading-relaxed">
            Pour changer d'email ou de mot de passe, créez d'abord un mot de passe Guardiens. La connexion avec Google continue de fonctionner. Si vous en avez déjà un, il suffit.
          </p>
          <Button variant="outline" size="lg" onClick={() => void send()} disabled={sending}>
            {sending ? "Envoi…" : "Recevoir le lien par email"}
          </Button>
        </>
      )}
    </div>
  );
};

const AccountSection = ({ user, who, profileHref, newEmail, setNewEmail, currentPasswordForEmail, setCurrentPasswordForEmail, onSubmitEmail }: any) => {
  const [changingEmail, setChangingEmail] = useState(false);
  return (
    <div className="space-y-6">
      <Rows>
        <Row name="Prénom et ville" hint={who || "À compléter"} action={<Link to={profileHref} aria-label="Modifier le prénom et la ville" className={LINK}>Modifier</Link>} />
        <Row name="Photo de profil" hint={user?.avatarUrl ? "Ajoutée" : "À ajouter"} action={<Link to={profileHref} aria-label={user?.avatarUrl ? "Changer la photo de profil" : "Ajouter une photo de profil"} className={LINK}>{user?.avatarUrl ? "Changer" : "Ajouter"}</Link>} />
        <Row name="Email" hint={user?.email} action={<button type="button" aria-label="Changer l'email" aria-expanded={changingEmail} onClick={() => setChangingEmail(!changingEmail)} className={LINK}>{changingEmail ? "Fermer" : "Changer"}</button>} />
        <Row name="Mot de passe" action={<Link to="/settings?section=security&focus=password" aria-label="Changer le mot de passe" className={LINK}>Changer</Link>} />
      </Rows>
      {changingEmail && (
        <div className="space-y-3">
          <Label htmlFor="new-email" className="text-base">Modifier l'email</Label>
          <Input id="new-email" type="email" placeholder="nouvelle@adresse.com" className="h-12 text-base" autoComplete="off"
            value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
          <Input id="current-pw-email" type="password" aria-label="Mot de passe actuel" placeholder="Mot de passe actuel" className="h-12 text-base"
            value={currentPasswordForEmail} onChange={(e) => setCurrentPasswordForEmail(e.target.value)} autoComplete="current-password" />
          <Button onClick={onSubmitEmail} disabled={!newEmail || !currentPasswordForEmail} size="lg">Envoyer le lien de confirmation</Button>
          <p className="text-[15px] text-muted-foreground">Le lien part à votre nouvelle adresse. Elle remplace l'ancienne quand vous l'ouvrez.</p>
        </div>
      )}
      <GooglePasswordNotice email={user?.email} />
    </div>
  );
};

const SecurityHub = ({ user, onOpen, onSignOutOthers, signingOutOthers }: { user: any; onOpen: (part: SecurityPartId) => void; onSignOutOthers: () => void; signingOutOthers: boolean }) => (
  <div data-testid="security-hub">
    <Group title="Votre identité" intro={user?.identityVerified
      ? "La mention « Identité vérifiée » est affichée sur votre fiche."
      : "La mention « Identité vérifiée » rassure les autres membres. Il suffit d'une photo nette de votre pièce. Elle est effacée 30 jours après la décision, la mention reste."}>
      {user?.identityVerified
        ? <button type="button" onClick={() => onOpen("identity")} className={`${LINK} min-h-11`}>Voir mon dossier</button>
        : <Button size="lg" className="mt-3.5" onClick={() => onOpen("identity")}>Vérifier mon identité</Button>}
    </Group>
    <Group title="Votre connexion">
      <Rows>
        <Row name="Mot de passe" hint="Celui de votre compte Guardiens" action={<button type="button" aria-label="Changer le mot de passe" onClick={() => onOpen("password")} className={LINK}>Changer</button>} />
        <Row name="Autres appareils" hint="Fermer votre compte partout ailleurs" action={<button type="button" aria-label="Déconnecter les autres appareils" disabled={signingOutOthers} onClick={onSignOutOthers} className={LINK}>{signingOutOthers ? "Déconnexion…" : "Déconnecter"}</button>} />
      </Rows>
    </Group>
    <Group title="Votre métier">
      <Rows>
        <Row name="Activité avec les animaux" hint="Éducateur, vétérinaire, toiletteur" action={<button type="button" aria-label="Déclarer une activité avec les animaux" onClick={() => onOpen("pro")} className={LINK}>Déclarer</button>} />
      </Rows>
    </Group>
  </div>
);

const SecuritySection = ({
  user, currentPassword, setCurrentPassword, newPassword, setNewPassword, confirmPassword, setConfirmPassword,
  showCurrent, setShowCurrent, showNew, setShowNew, onSubmit, onSignOutOthers, signingOutOthers, part,
}: any) => {
  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  return (
    <section>
      <p className="mb-5 text-base leading-relaxed">{part === "sessions" ? "Gardez la main sur les appareils où votre compte est ouvert." : "Choisissez un mot de passe que vous utilisez seulement ici."}</p>

      <div className="space-y-6">
        {part !== "sessions" && <GooglePasswordNotice email={user?.email} />}
        {part !== "sessions" && <div className="space-y-3">
          <Label htmlFor="current-pw">Mot de passe actuel</Label>
          <div className="relative">
            <Input id="current-pw" type={showCurrent ? "text" : "password"}
              value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password" />
            <button type="button" onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={showCurrent ? "Masquer" : "Afficher"}>
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Label htmlFor="new-pw">Nouveau mot de passe</Label>
          <div className="relative">
            <Input id="new-pw" type={showNew ? "text" : "password"}
              value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password" />
            <button type="button" onClick={() => setShowNew(!showNew)}
              className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={showNew ? "Masquer" : "Afficher"}>
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {newPassword && (
            <div className="space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`h-1 flex-1 rounded-full ${i <= strength.score ? strength.color : "bg-muted"}`} />
                ))}
              </div>
              {strength.label && (
                <p className="text-xs text-muted-foreground">Force : {strength.label}</p>
              )}
            </div>
          )}

          <Input type={showNew ? "text" : "password"} aria-label="Confirmer le nouveau mot de passe" placeholder="Confirmer le nouveau mot de passe"
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password" />

          <Button onClick={onSubmit}
            disabled={!currentPassword || !newPassword || !confirmPassword}
            size="lg">
            Mettre à jour le mot de passe
          </Button>
          <p className="text-xs text-muted-foreground">
            Minimum 8 caractères, avec majuscules, minuscules et chiffres ou symboles.
          </p>
        </div>}

        {part === "sessions" && <div className="space-y-2">
          <p className="text-base leading-relaxed">
            Vous pensez que quelqu'un d'autre utilise votre compte ? Fermez-le partout ailleurs, puis changez votre mot de passe.
          </p>
          <Button variant="outline" size="lg" onClick={onSignOutOthers} disabled={signingOutOthers}>
            {signingOutOthers ? "Déconnexion..." : "Déconnecter tous les autres appareils"}
          </Button>
        </div>}
      </div>
    </section>
  );
};

const EmergencySection = ({ user }: any) => {
  const { data: rep } = useProfileReputation(user?.id);
  const [state, setState] = useState<{ has: boolean; reviews: number } | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      const [emRes, revRes]: any[] = await Promise.all([
        (supabase as any)
          .from("emergency_sitter_profiles")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle(),
        // Lot X3c : avis publiés reçus par le membre (table reviews). La table
        // l'ancienne table lue ici était absente, la carte restait toujours verrouillée.
        (supabase as any)
          .from("reviews")
          .select("id", { count: "exact", head: true })
          .eq("reviewee_id", user.id)
          .eq("published", true),
      ]);
      if (cancelled) return;
      setState({
        has: !!emRes?.data,
        reviews: revRes?.count ?? 0,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return (
    <Group title="Gardien d'urgence" anchor="urgence" intro="Le réseau d'urgence est à venir : des gardes de dernière minute, pour les profils éligibles.">
      <Rows>
      {state === null ? (
        <div className="h-[68px] animate-pulse bg-muted/30" aria-hidden="true" />
      ) : (
        <SitterEmergencyCardCompact
          hasEmergencyProfile={state.has}
          completedSits={rep?.completed_sits ?? 0}
          avgRating={rep?.note_moyenne ?? 0}
          reviewsCount={state.reviews}
        />
      )}
      </Rows>
    </Group>
  );
};



const VISIBILITY: Choice<string>[] = [
  { value: "all", label: "Tout le monde, y compris Google" },
  { value: "members", label: "Les membres connectés" },
  { value: "verified", label: "Les membres à l'identité vérifiée" },
];

const PrivacySection = ({ prefs, onSave }: any) => (
  <>
    <Group title="Qui voit votre fiche">
      <RadioList label="Qui voit votre fiche" choices={VISIBILITY} value={prefs.profile_visibility}
        onChange={(v) => onSave({ profile_visibility: v, profile_visibility_seen_at: new Date().toISOString() })} />
      <p className="mt-1 text-base leading-relaxed text-foreground/85">
        {prefs.profile_visibility === "all"
          ? "Votre prénom, votre photo, votre ville et votre présentation sont visibles par tous, y compris les moteurs de recherche. "
          : "Votre profil n'est plus visible des visiteurs ni des moteurs de recherche (le retrait des résultats peut prendre quelques semaines). "}
        Votre nom, votre email et votre adresse ne sont jamais publics.{" "}
        <a href="/confidentialite#visibilite" className="text-primary underline underline-offset-4">Ce qui est visible publiquement</a>
      </p>
    </Group>

    <Group title="Ce que votre fiche montre">
      <Rows>
        <GradeSettingRow />
        <RewardsSettingRows />
        <SwitchRow id="pref-show-last-seen" name="Dernière connexion" hint="Dans vos conversations" checked={prefs.show_last_seen} onChange={(v) => onSave({ show_last_seen: v })} />
      </Rows>
    </Group>

    <Group title="Faire connaître Guardiens">
      <Rows>
        {/* Ce nom est cité par les CGU 11 et la politique de confidentialité. */}
        <SwitchRow id="pref-content-highlight" name="Mise en avant de mes contenus"
          hint={prefs.content_highlight
            ? "Un extrait de vos avis ou l'une de vos annonces, avec votre prénom et votre commune, sur l'accueil, dans nos emails et sur nos réseaux."
            : "Guardiens ne met plus vos contenus en avant. Vos annonces et vos avis restent visibles à leur place habituelle."}
          checked={prefs.content_highlight} onChange={(v) => onSave({ content_highlight: v })} />
      </Rows>
      <p className="mt-2 text-[15px] leading-snug text-muted-foreground">
        Une photo de vous demande toujours votre accord à part.{" "}
        <a href="/cgu?version=11#mise-en-avant" className="text-primary underline underline-offset-4">En savoir plus</a>
      </p>
    </Group>
  </>
);

const THEMES: Choice<string>[] = [
  { value: "light", label: "Clair" },
  { value: "dark", label: "Sombre" },
  { value: "system", label: "Comme mon appareil" },
];

const ThemeSection = () => {
  const { theme, setTheme } = useTheme();
  return (
    <Group title="Couleurs" anchor="couleurs">
      <RadioList label="Couleurs" choices={THEMES} value={theme} onChange={(v) => setTheme(v as any)} />
      <p className="text-[15px] text-muted-foreground">Certaines pages gardent toujours les couleurs claires.</p>
    </Group>
  );
};

type AlmaPresence = AlmaFrequency | "hidden";
const ALMA_CHOICES: Choice<AlmaPresence>[] = [
  { value: "hidden", label: "Masquée" },
  { value: "silent", label: "Seulement quand je l'appelle" },
  { value: "low", label: "Pour l'essentiel" },
  { value: "balanced", label: "De temps en temps" },
  { value: "talkative", label: "Souvent" },
];

interface AlmaCategoryGroup {
  label: string;
  types: { id: string; label: string }[];
}

const ALMA_CATEGORY_GROUPS: AlmaCategoryGroup[] = [
  {
    label: "Animaux",
    types: [
      { id: "dog_behavior_tip", label: "Comportement du chien" },
      { id: "cat_behavior_tip", label: "Comportement du chat" },
      { id: "pet_care_tip", label: "Soins et bien-être" },
      { id: "breed_did_you_know", label: "Le saviez-vous, races" },
    ],
  },
  {
    label: "Maison et saison",
    types: [
      { id: "home_care_tip", label: "Entretien de la maison" },
      { id: "seasonal_advice", label: "Conseils de saison" },
    ],
  },
  {
    label: "Entraide et communauté",
    types: [
      { id: "mutual_aid_tip", label: "Entraide" },
      { id: "city_did_you_know", label: "Le saviez-vous, ville" },
    ],
  },
  {
    label: "Ton et ambiance",
    types: [
      { id: "animal_humor", label: "Humour animalier" },
      { id: "social_stat", label: "Statistiques communautaires" },
      // Lot A7 : bulles des moments du carnet (première annonce, première garde...).
      { id: "alma_moment", label: "Moments de notre carnet" },
    ],
  },
];

const AlmaSection = () => {
  const { user } = useAuth();
  const { frequency, loading, setFrequency } = useAlmaFrequency();
  const { hidden, loading: hiddenLoading, setHidden } = useAlmaHidden();
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [muted, setMuted] = useState<Set<string>>(new Set());
  const [mutedLoaded, setMutedLoaded] = useState(false);


  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("alma_muted_categories" as any)
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      const arr = (data as any)?.alma_muted_categories;
      if (Array.isArray(arr)) setMuted(new Set(arr as string[]));
      setMutedLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  const persistMuted = async (next: Set<string>) => {
    if (!user?.id) return;
    const previous = muted;
    setMuted(next);
    const saved = await saveOrWarn(supabase
      .from("profiles")
      .update({ alma_muted_categories: Array.from(next) } as any)
      .eq("id", user.id), "alma-sujets");
    if (!saved) setMuted(previous);
  };

  const toggleCategory = (id: string, enabled: boolean) => {
    const next = new Set(muted);
    if (enabled) next.delete(id); else next.add(id);
    void persistMuted(next);
  };

  const choosePresence = async (next: AlmaPresence) => {
    if (next === "hidden") { await setHidden(true); return; }
    if (next !== frequency) await setFrequency(next);
    if (hidden) await setHidden(false);
  };

  const topic = (id: string, label: string) => (
    <SwitchRow key={id} id={`alma-${id}`} name={label} checked={!muted.has(id)} disabled={!mutedLoaded} onChange={(v) => toggleCategory(id, v)} />
  );

  return (
    <Group title="Alma" anchor="alma" intro="La chienne de la maison répond à vos questions, et parfois prend la parole.">
      <RadioList label="Présence d'Alma" choices={ALMA_CHOICES} disabled={loading || hiddenLoading}
        value={loading || hiddenLoading ? null : hidden ? "hidden" : frequency} onChange={(v) => void choosePresence(v)} />
      <button type="button" aria-expanded={topicsOpen} onClick={() => setTopicsOpen(!topicsOpen)} className={`${LINK} min-h-11`}>
        {topicsOpen ? "Fermer ses sujets" : "Choisir ses sujets"}
      </button>
      {topicsOpen && (
        <div className="mt-2 space-y-5">
          {ALMA_CATEGORY_GROUPS.map((group) => (
            <div key={group.label}>
              <h3 className="text-base font-semibold">{group.label}</h3>
              <Rows>{group.types.map((t) => topic(t.id, t.label))}</Rows>
            </div>
          ))}
          <div>
            <h3 className="text-base font-semibold">Coup de pouce</h3>
            <Rows>{topic("usage_nudge", "Rappels utiles (profil à compléter, annonce à publier)")}</Rows>
          </div>
        </div>
      )}
    </Group>
  );
};

const DataSection = ({ onExport, exporting }: any) => (
  <Group title="Vos données" anchor="donnees">
    <Rows>
      <BlockedMembersCard />
      <Row name="Copie de mes données" hint="Un fichier, préparé tout de suite"
        action={<button type="button" aria-label="Télécharger mes données" onClick={onExport} disabled={exporting} className={LINK}>{exporting ? "Préparation…" : "Télécharger"}</button>} />
    </Rows>
    <p className="mt-2 text-[15px] leading-snug text-muted-foreground">
      Votre profil, vos logements et animaux, vos gardes, candidatures, avis et messages, l'entraide, les sorties, les balades, vos galeries (adresses des photos), vos points, vos alertes et vos réglages. Pour vos échanges avec Alma ou toute autre donnée,{" "}
      <Link to="/contact" className="text-primary underline underline-offset-4">écrivez-nous</Link>.
    </p>
  </Group>
);

const HELP_LINKS = [
  { to: "/contact", label: "Nous écrire" },
  { to: "/faq", label: "Questions fréquentes" },
  { to: "/dashboard?tour=true", label: "Revoir la présentation de Guardiens" },
  { to: "/cgu", label: "Conditions générales d'utilisation" },
  { to: "/cgs", label: "Conditions générales de services" },
  { to: "/confidentialite", label: "Politique de confidentialité" },
  { to: "/cookies", label: "Politique cookies" },
  { to: "/mentions-legales", label: "Mentions légales" },
];

const HelpSection = () => (
  <Rows>
    {HELP_LINKS.map(({ to, label }) => (
      <Link key={to} to={to} className="flex min-h-[52px] items-center justify-between gap-3 text-[17px] text-foreground hover:text-primary">
        <span>{label}</span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    ))}
  </Rows>
);

/** Une garde prévue retient le compte : l'écran dit laquelle, et comment faire. */
const CommitmentNotice = ({ commitments }: { commitments: Commitment[] }) => {
  const next = commitments[0];
  const more = commitments.length - 1;
  const others = more > 0 ? ` ${more === 1 ? "Un autre engagement est" : `${more} autres engagements sont`} aussi en cours.` : "";
  if (next.kind === "application") {
    return (
      <Group title={commitments.length > 1 ? "Des candidatures sont ouvertes" : "Une candidature est ouverte"}
        intro="Retirez-la depuis vos candidatures. Vous pourrez ensuite supprimer votre compte.">
        <Button size="lg" className="mt-4" asChild><Link to="/mes-candidatures">Voir mes candidatures</Link></Button>
      </Group>
    );
  }
  const range = formatDateRangeFr(next.start, next.end);
  const dates = range ? range.charAt(0).toUpperCase() + range.slice(1) : "Une garde est prévue";
  return (
    <Group title="Une garde vous attend"
      intro={`${dates}${next.city ? `, à ${next.city}` : ""}. L'autre personne compte sur vous : votre compte reste ouvert jusqu'à la fin de cette garde.${others}`}>
      <Button size="lg" className="mt-4" asChild><Link to={`/sits/${next.sitId}`}>Voir cette garde</Link></Button>
      <p className="mt-4 text-base leading-relaxed text-foreground/85">Un empêchement ? La garde s'annule depuis sa fiche. Vous pourrez ensuite supprimer votre compte.</p>
    </Group>
  );
};

const DangerSection = ({ commitments, sitter, onExport, exporting, onRequestDelete }: {
  commitments: Commitment[]; sitter: boolean; onExport: () => void; exporting: boolean; onRequestDelete: () => void;
}) => (
  <>
    {commitments.length > 0 && <CommitmentNotice commitments={commitments} />}
    <Group title="Souffler un moment" intro="Vous gardez votre compte, vos avis et votre historique.">
      <Rows>
        <Row name="Moins d'emails" hint="Garder seulement ceux de vos échanges" action={<Link to="/settings?section=notifications" aria-label="Régler mes emails" className={LINK}>Régler</Link>} />
        {sitter && <Row name="Disponible pour garder" hint="Mettre vos gardes en pause" action={<Link to="/settings?section=spaces" aria-label="Régler ma disponibilité" className={LINK}>Régler</Link>} />}
        <Row name="Fiche visible" hint="La réserver aux membres" action={<Link to="/settings?section=privacy" aria-label="Régler qui voit ma fiche" className={LINK}>Régler</Link>} />
      </Rows>
    </Group>
    <Group title="Supprimer mon compte" intro="C'est immédiat et définitif. Vos données sont effacées. Vos avis et vos messages restent chez les autres membres, sans votre nom. Votre adresse email est gardée à part pendant un an, comme preuve de votre demande, puis effacée.">
      <button type="button" onClick={onExport} disabled={exporting} className={`${LINK} mt-1 min-h-11 text-left`}>
        {exporting ? "Préparation…" : "Récupérer mes données avant de partir"}
      </button>
      {commitments.length === 0 && (
        <div className="mt-3">
          <Button variant="outline" size="lg" data-look-btn="aucun" className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={onRequestDelete}>
            Supprimer mon compte
          </Button>
        </div>
      )}
    </Group>
  </>
);

export default Settings;
