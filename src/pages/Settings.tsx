import LoadFailed from "@/components/shared/LoadFailed";
import { saveOrWarn } from "@/lib/checkedWrite";
import { buildAccountExport } from "@/lib/accountExport";
import { getRecoveryRedirectUrl } from "@/lib/authRedirect";
import { applicationStillCommits } from "../../supabase/functions/_shared/active-commitments";
import { useState, useEffect, useMemo } from "react";
import BlockedMembersCard from "@/components/settings/BlockedMembersCard";
import { useSearchParams } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import GradeSettingRow from "@/components/keys/GradeSettingRow";
import RewardsSettingRows from "@/components/keys/RewardsSettingRows";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "sonner";
import {
  User, Bell, Shield, Trash2, Download, Sun, Moon, Monitor, ArrowRight,
  CreditCard, HelpCircle, Eye, EyeOff, AlertTriangle, LogOut, Layers,
  Loader2, CheckCircle2, MessageCircle, Handshake, Zap, MapPin, Smartphone, ChevronRight, ArrowLeft,
} from "lucide-react";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import ActiveRolesSection from "@/components/settings/ActiveRolesSection";
import IdentityVerificationSection from "@/components/settings/IdentityVerificationSection";
import ProVerificationSection from "@/components/settings/ProVerificationSection";
import AlertsSection from "@/components/settings/AlertsSection";
import OwnerPitchSection from "@/components/settings/OwnerPitchSection";
import SitterEmergencyCardCompact from "@/components/dashboard/sitter/SitterEmergencyCardCompact";
import EmailDigestCard from "@/components/dashboard/sitter/EmailDigestCard";
import { useProfileReputation } from "@/hooks/useProfileReputation";
import { useTheme } from "@/contexts/ThemeContext";
import { getPasswordStrength, validateStrongPassword } from "@/lib/passwordStrength";
import { Link } from "@/lib/router-compat";
import { useAlmaFrequency, type AlmaFrequency } from "@/hooks/useAlmaFrequency";
import { useAlmaHidden } from "@/hooks/useAlmaHidden";
import InstallAppSection from "@/components/settings/InstallAppSection";
import { useIsMobile } from "@/hooks/use-mobile";
import PushNotificationsSection from "@/components/settings/PushNotificationsSection";
import AdminTeamAlertsSection from "@/components/settings/AdminTeamAlertsSection";


interface NotifPrefs {
  email_new_application: boolean;
  email_messages: boolean;
  email_reminders: boolean;
  /** Lot REG1 : lu et écrit dans email_preferences, la table que lisent les envois. */
  product_emails: boolean;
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
  product_emails: true,
  message_email_delay: "30min",
  profile_visibility: "all",
  show_last_seen: true,
  content_highlight: true,
};

type SectionId =
  | "account" | "security" | "spaces" | "notifications" | "alerts" | "installation"
  | "privacy" | "owner-pitch" | "emergency" | "appearance" | "alma" | "billing" | "data" | "help" | "danger";

interface SectionDef {
  id: SectionId;
  label: string;
  icon: React.ElementType;
  group: "Compte" | "Préférences" | "Mes espaces" | "Aide et données" | "Suppression";
}

const SECTIONS: SectionDef[] = [
  { id: "account", label: "Mon compte", icon: User, group: "Compte" },
  { id: "security", label: "Sécurité et identité", icon: Shield, group: "Compte" },
  { id: "spaces", label: "Mes espaces", icon: Layers, group: "Mes espaces" },
  { id: "owner-pitch", label: "Propositions de garde", icon: Handshake, group: "Mes espaces" },
  { id: "emergency", label: "Gardien d'urgence", icon: Zap, group: "Mes espaces" },
  { id: "billing", label: "Gratuité", icon: CreditCard, group: "Mes espaces" },
  { id: "notifications", label: "Notifications", icon: Bell, group: "Préférences" },
  { id: "alerts", label: "Alertes annonces", icon: MapPin, group: "Préférences" },
  { id: "privacy", label: "Confidentialité", icon: EyeOff, group: "Préférences" },
  { id: "appearance", label: "Apparence", icon: Sun, group: "Préférences" },
  { id: "installation", label: "Installer Guardiens", icon: Smartphone, group: "Préférences" },
  { id: "alma", label: "Alma", icon: MessageCircle, group: "Préférences" },
  { id: "data", label: "Mes données", icon: Download, group: "Aide et données" },
  { id: "help", label: "Aide et liens utiles", icon: HelpCircle, group: "Aide et données" },
  { id: "danger", label: "Supprimer mon compte", icon: AlertTriangle, group: "Suppression" },
];

const Settings = () => {
  const { user, activeRole } = useAuth();
  const profileHref = (user?.role === "both" ? activeRole : user?.role) === "owner" ? "/owner-profile" : "/profile";
  const [prefs, setPrefs] = useState<NotifPrefs>(defaultPrefs);
  const [loading, setLoading] = useState(true);
  const [prefsFailed, setPrefsFailed] = useState(false);
  const [prefsAttempt, setPrefsAttempt] = useState(0);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [activeSection, setActiveSectionState] = useState<SectionId>("account");
  const [searchParams, setSearchParams] = useSearchParams();
  const isMobile = useIsMobile();
  // Lot PAR2 : l'adresse suit la section (retour du téléphone, rechargement,
  // partage). Sur téléphone, sans section dans l'adresse, la liste s'affiche.
  const sectionParam = searchParams.get("section") || searchParams.get("tab");
  const hasSectionParam = !!sectionParam && SECTIONS.some((s) => s.id === sectionParam);
  const showSectionList = isMobile && !hasSectionParam;
  // Lot PAR4 : Sécurité et identité s'ouvre sur un sommaire, chaque sujet a sa page.
  const focusParam = searchParams.get("focus");
  // Les liens d'invitation à vérifier son identité (?section=security&src=…)
  // ouvrent la page Identité, comme avant le sommaire.
  const securityPart = SECURITY_PARTS.find((part) => part.id === focusParam)?.id
    ?? (searchParams.get("src") ? "identity" : null);
  const openSecurityPart = (part: SecurityPartId | null) =>
    setSearchParams(part ? { section: "security", focus: part } : { section: "security" });
  const setActiveSection = (id: SectionId) => {
    setActiveSectionState(id);
    setSearchParams({ section: id });
  };

  // Deep-link via ?section=xxx ou ?tab=xxx (aliases). Toutes les sections déclarées sont valides.
  useEffect(() => {
    const param = (searchParams.get("section") || searchParams.get("tab")) as SectionId | null;
    const valid: SectionId[] = SECTIONS.map((s) => s.id);
    if (param && valid.includes(param)) {
      setActiveSectionState(param);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Account
  const [newEmail, setNewEmail] = useState("");
  const [currentPasswordForEmail, setCurrentPasswordForEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  // Master notif toggle (UI only, derives from individual toggles)
  const allNotifsOn = useMemo(
    () =>
      prefs.email_new_application && prefs.email_messages && prefs.email_reminders &&
      prefs.product_emails,
    [prefs],
  );

  // Deletion
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [activeCommitmentsCount, setActiveCommitmentsCount] = useState<number | null>(null);

  // Export
  const [exporting, setExporting] = useState(false);

  // Logout other sessions
  const [signingOutOthers, setSigningOutOthers] = useState(false);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setPrefsFailed(false);
      const [{ data, error: notifError }, { data: emailPrefs, error: emailError }] = await Promise.all([
        supabase.from("notification_preferences").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("email_preferences").select("product_emails").eq("user_id", user.id).maybeSingle(),
      ]);
      const error = notifError ?? emailError;
      // Sans les réglages réels, toucher un interrupteur enregistrerait les valeurs par défaut.
      if (error) { setPrefsFailed(true); setLoading(false); return; }
      const productEmails = emailPrefs?.product_emails !== false;
      if (!data) setPrefs({ ...defaultPrefs, product_emails: productEmails });
      else {
        setPrefs({
          email_new_application: data.email_new_application,
          email_messages: data.email_messages,
          email_reminders: data.email_reminders,
          product_emails: productEmails,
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
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .in("status", ["confirmed", "in_progress"]),
        supabase.rpc("get_my_applications"),
      ]);
      // Lecture en échec : le serveur refait ce contrôle avant tout effacement.
      if (ownerSits.error || sitterApps.error) return;
      const open = ((sitterApps.data as any[]) ?? []).filter((a) => applicationStillCommits(a.status, a.sit_status)).length;
      setActiveCommitmentsCount((ownerSits.count || 0) + open);
    })();
  }, [user]);

  const savePrefs = async (updated: Partial<NotifPrefs>) => {
    if (!user) return;
    const previousPrefs = prefs;
    const newPrefs = { ...prefs, ...updated };
    setPrefs(newPrefs);
    const key = Object.keys(updated)[0];
    setSavingKey(key);
    const { product_emails: productEmails, ...notif } = newPrefs;
    let error: unknown = null;
    if (Object.keys(updated).some((k) => k !== "product_emails")) {
      ({ error } = await supabase
        .from("notification_preferences")
        .upsert({ user_id: user.id, ...notif, updated_at: new Date().toISOString() }, { onConflict: "user_id" }));
    }
    // Écrit seulement quand ce réglage est touché : une désinscription faite
    // depuis un email ne se lève jamais par un réglage sans rapport.
    if (!error && updated.product_emails !== undefined) {
      ({ error } = await supabase.rpc("patch_my_email_preferences" as any, { p_product_emails: productEmails } as any));
      // Lot ALR6 : rallumer lève aussi une ancienne désinscription totale.
      if (!error && productEmails) ({ error } = await supabase.rpc("lift_my_unsubscribe" as any));
    }
    setSavingKey(null);
    // Lot PAR1 : l'écran dit l'état réel. Échec = retour à l'ancien réglage.
    if (error) {
      setPrefs(previousPrefs);
      // Deux tables : la première a pu s'enregistrer. L'écran relit l'état réel.
      if (Object.keys(updated).length > 1) setPrefsAttempt((n) => n + 1);
      toast.error("L'enregistrement a échoué. Vérifiez vos réglages, puis réessayez dans un instant.");
    } else {
      toast.success("Réglage enregistré");
    }
  };

  const handleMasterToggle = async (v: boolean) => {
    await savePrefs({
      email_new_application: v,
      email_messages: v,
      email_reminders: v,
      product_emails: v,
    });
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

  // Group sections for sidebar
  // Lot REG1 : une rubrique réservée à un espace se montre à qui a cet espace.
  const groupedSections = SECTIONS.filter((s) =>
    s.id === "owner-pitch" ? user?.role !== "sitter" : s.id === "emergency" ? user?.role !== "owner" : true,
  ).reduce<Record<string, SectionDef[]>>((acc, s) => {
    (acc[s.group] ||= []).push(s);
    return acc;
  }, {});

  const renderSection = (id: SectionId) => {
    if (prefsFailed && (id === "notifications" || id === "privacy")) {
      return <LoadFailed what="Vos réglages n'ont pas pu s'afficher." onRetry={() => setPrefsAttempt((n) => n + 1)} />;
    }
    switch (id) {
      case "account": return <AccountSection
        user={user}
        profileHref={profileHref}
        newEmail={newEmail} setNewEmail={setNewEmail}
        currentPasswordForEmail={currentPasswordForEmail} setCurrentPasswordForEmail={setCurrentPasswordForEmail}
        onSubmitEmail={handleEmailChange}
      />;
      case "security": return securityPart === null ? (
        <SecurityHub onOpen={openSecurityPart} />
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
      case "spaces": return <ActiveRolesSection />;
      case "owner-pitch": return <OwnerPitchSection user={user} />;
      case "emergency": return <EmergencySection user={user} />;
      case "notifications": return <NotificationsSection
        prefs={prefs} savingKey={savingKey} allNotifsOn={allNotifsOn}
        onMasterToggle={handleMasterToggle} onSave={savePrefs}
      />;
      case "alerts": return <AlertsSection user={user} />;
      case "privacy": return <PrivacySection prefs={prefs} onSave={savePrefs} />;
      case "appearance": return <ThemeSection />;
      case "installation": return <InstallAppSection />;
      case "alma": return <AlmaFrequencySection />;
      case "billing": return <BillingSection user={user} />;
      case "data": return <DataSection onExport={handleExport} exporting={exporting} />;
      case "help": return <HelpSection />;
      case "danger": return <DangerSection
        user={user}
        activeCommitmentsCount={activeCommitmentsCount}
        onRequestDelete={() => setDeleteOpen(true)}
      />;
    }
  };

  // Identity verification is part of "security" section
  return (
    <div className="min-h-screen bg-background">
      <Head>
        <title>Paramètres, Guardiens</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 pb-24 md:pb-10">
        <PageBreadcrumb items={[{ label: "Paramètres" }]} />
        <h1 className="font-heading text-2xl md:text-3xl font-bold mt-4 mb-6">Paramètres</h1>

        <div className="md:grid md:grid-cols-[260px_1fr] md:gap-8">
          {/* Sidebar, desktop */}
          <aside className="hidden md:block">
            <nav aria-label="Navigation des paramètres" className="sticky top-6 space-y-6">
              {Object.entries(groupedSections).map(([group, items]) => (
                <div key={group}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-3">{group}</p>
                  <ul className="space-y-0.5">
                    {items.map((s) => {
                      const Icon = s.icon;
                      const isActive = activeSection === s.id;
                      const isDanger = s.id === "danger";
                      return (
                        <li key={s.id}>
                          <button
                            onClick={() => setActiveSection(s.id)}
                            aria-current={isActive ? "page" : undefined}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              isActive
                                ? isDanger
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-primary/10 text-primary"
                                : isDanger
                                  ? "text-destructive/80 hover:bg-destructive/5"
                                  : "text-foreground hover:bg-accent"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="text-left">{s.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          {/* Lot PAR2, téléphone : liste des sections, puis la section seule. */}
          {showSectionList ? (
            <nav aria-label="Navigation des paramètres" data-testid="settings-section-list" className="md:hidden space-y-5">
              {Object.entries(groupedSections).map(([group, items]) => (
                <div key={group}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-1">{group}</p>
                  <ul className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
                    {items.map((s) => {
                      const Icon = s.icon;
                      const isDanger = s.id === "danger";
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => setActiveSection(s.id)}
                            className={`w-full min-h-[52px] flex items-center gap-3 px-4 py-3 text-left text-[15px] font-medium ${isDanger ? "text-destructive" : "text-foreground"}`}
                          >
                            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                            <span className="flex-1 min-w-0">{s.label}</span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          ) : (
            <div className="md:hidden mb-3">
              <button
                type="button"
                data-testid="settings-back-to-list"
                onClick={() => setSearchParams({})}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-primary"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Tous les paramètres
              </button>
            </div>
          )}

          {/* Content */}
          <main className={`min-w-0 ${showSectionList ? "hidden md:block" : ""}`} data-settings-main>
            <div className="rounded-xl border border-border bg-card p-5 md:p-7">
              {activeSection === "security" && securityPart !== null && (
                <button
                  type="button"
                  data-testid="security-back"
                  onClick={() => openSecurityPart(null)}
                  className="mb-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-primary"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Sécurité et identité
                </button>
              )}
              {renderSection(activeSection)}
            </div>
          </main>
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
          {activeCommitmentsCount !== null && activeCommitmentsCount > 0 && (
            <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
              <p className="font-medium text-warning">Engagement(s) en cours</p>
              <p className="text-xs text-foreground/80 mt-1">
                Vous avez {activeCommitmentsCount} engagement{activeCommitmentsCount > 1 ? "s" : ""} actif{activeCommitmentsCount > 1 ? "s" : ""} (gardes confirmées ou candidatures en attente). Veuillez les finaliser ou annuler avant de supprimer votre compte.
              </p>
            </div>
          )}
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
                (activeCommitmentsCount ?? 0) > 0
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

const SectionHeader = ({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description?: string }) => (
  <div className="mb-5">
    <div className="flex items-center gap-2 mb-1">
      <Icon className="h-5 w-5 text-primary" />
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
    </div>
    {description && <p className="text-sm text-muted-foreground">{description}</p>}
  </div>
);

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
    <div data-testid="google-password-notice" className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
      <p className="text-sm font-medium">Vous vous connectez avec Google</p>
      {sent ? (
        <p role="status" className="text-sm text-muted-foreground">
          Un lien est parti à {email}. Ouvrez-le pour choisir votre mot de passe, puis revenez ici.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Pour changer d'email ou de mot de passe, créez d'abord un mot de passe Guardiens. La connexion avec Google continue de fonctionner. Si vous en avez déjà un, remplissez le formulaire ci-dessous.
          </p>
          <Button variant="outline" size="sm" onClick={() => void send()} disabled={sending}>
            {sending ? "Envoi…" : "Recevoir le lien par email"}
          </Button>
        </>
      )}
    </div>
  );
};

const AccountSection = ({ user, profileHref, newEmail, setNewEmail, currentPasswordForEmail, setCurrentPasswordForEmail, onSubmitEmail }: any) => (
  <section>
    <SectionHeader icon={User} title="Mon compte" description="Email, photo de profil et identifiants de connexion." />
    <div className="space-y-6">
      <GooglePasswordNotice email={user?.email} />
      <div className="space-y-2">
        <Label className="text-sm">Email actuel</Label>
        <p className="text-sm font-medium text-foreground">{user?.email}</p>
      </div>

      <div className="space-y-3">
        <Label htmlFor="new-email">Modifier l'email</Label>
        <Input id="new-email" type="email" placeholder="nouvelle@adresse.com"
          value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
        <Input id="current-pw-email" type="password" aria-label="Mot de passe actuel" placeholder="Mot de passe actuel"
          value={currentPasswordForEmail} onChange={(e) => setCurrentPasswordForEmail(e.target.value)} autoComplete="current-password" />
        <Button onClick={onSubmitEmail} disabled={!newEmail || !currentPasswordForEmail} size="sm">
          Envoyer le lien de confirmation
        </Button>
        <p className="text-xs text-muted-foreground">
          Un email de confirmation sera envoyé à votre nouvelle adresse pour valider le changement.
        </p>
      </div>

      <div>
        <Button variant="outline" size="sm" asChild>
          <a href={profileHref} className="gap-2">
            Modifier ma photo de profil
            <ArrowRight className="h-4 w-4" />
          </a>
        </Button>
      </div>
    </div>
  </section>
);

type SecurityPartId = "password" | "sessions" | "identity" | "pro";
const SECURITY_PARTS: ReadonlyArray<{ id: SecurityPartId; label: string; hint: string }> = [
  { id: "password", label: "Mot de passe", hint: "Modifier le mot de passe de votre compte." },
  { id: "sessions", label: "Appareils connectés", hint: "Déconnecter vos autres appareils." },
  { id: "identity", label: "Vérification d'identité", hint: "L'écusson qui rassure les autres membres." },
  { id: "pro", label: "Statut professionnel", hint: "Déclarer une activité liée aux animaux." },
];

const SecurityHub = ({ onOpen }: { onOpen: (part: SecurityPartId) => void }) => (
  <section data-testid="security-hub">
    <SectionHeader icon={Shield} title="Sécurité et identité" description="Quatre sujets, chacun sur sa page." />
    <ul className="divide-y divide-border rounded-xl border border-border">
      {SECURITY_PARTS.map((part) => (
        <li key={part.id}>
          <button
            type="button"
            onClick={() => onOpen(part.id)}
            className="flex w-full min-h-[60px] items-center gap-3 px-4 py-2 text-left"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium text-foreground">{part.label}</span>
              <span className="block text-xs text-muted-foreground">{part.hint}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  </section>
);

const SecuritySection = ({
  user, currentPassword, setCurrentPassword, newPassword, setNewPassword, confirmPassword, setConfirmPassword,
  showCurrent, setShowCurrent, showNew, setShowNew, onSubmit, onSignOutOthers, signingOutOthers, part,
}: any) => {
  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  return (
    <section>
      <SectionHeader
        icon={part === "sessions" ? LogOut : Shield}
        title={part === "sessions" ? "Appareils connectés" : "Mot de passe"}
        description={part === "sessions" ? "Gardez la main sur les appareils où votre compte est ouvert." : "Choisissez un mot de passe que vous utilisez seulement ici."}
      />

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
            size="sm">
            Mettre à jour le mot de passe
          </Button>
          <p className="text-xs text-muted-foreground">
            Minimum 8 caractères, avec majuscules, minuscules et chiffres ou symboles.
          </p>
        </div>}

        {part === "sessions" && <div className="space-y-2">
          <Label className="text-sm">Sessions actives</Label>
          <p className="text-xs text-muted-foreground">
            Déconnecter tous vos autres appareils si vous pensez que votre compte est compromis.
          </p>
          <Button variant="outline" size="sm" onClick={onSignOutOthers} disabled={signingOutOthers} className="gap-2">
            <LogOut className="h-4 w-4" />
            {signingOutOthers ? "Déconnexion..." : "Déconnecter tous les autres appareils"}
          </Button>
        </div>}
      </div>
    </section>
  );
};

const EMAIL_GROUPS = [
  {
    title: "Vos échanges",
    hint: "Ce qui attend une réponse de votre part.",
    zonesLink: false,
    rows: [
      { key: "email_messages", label: "Messages", hint: "Un membre vous écrit." },
      { key: "email_new_application", label: "Candidatures", hint: "Sur vos annonces." },
      { key: "email_reminders", label: "Rappels de garde", hint: "Avant et pendant une garde." },
    ],
  },
  {
    title: "Près de chez vous",
    hint: "Nos conseils, et les nouveautés de votre secteur.",
    zonesLink: true,
    rows: [
      { key: "product_emails", label: "Conseils et rappels d'avis", hint: "Commande aussi vos zones d'alerte et le résumé quotidien." },
    ],
  },
] as const;

const NotificationsSection = ({ prefs, savingKey, allNotifsOn, onMasterToggle, onSave }: any) => (
  <section>
    {/* Lot PAR4 : un ordre de lecture unique. Cet appareil, puis les emails
        par sujet, puis les alertes de l'équipe. */}
    <PushNotificationsSection />
    <SectionHeader icon={Bell} title="Par email" description="Choisissez les emails que vous recevez, sujet par sujet." />

    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
        <div>
          <Label htmlFor="email-all" className="text-sm font-medium">Tous les emails</Label>
          <p className="text-xs text-muted-foreground">Bascule rapide pour tous les emails ci-dessous.</p>
        </div>
        <Switch id="email-all" checked={allNotifsOn} onCheckedChange={onMasterToggle} />
      </div>

      {EMAIL_GROUPS.map((group) => (
        <div key={group.title} data-testid="email-group" className="rounded-xl border border-border p-4">
          <h3 className="text-sm font-semibold">{group.title}</h3>
          <p className="mb-2 text-xs text-muted-foreground">{group.hint}</p>
          <div className="divide-y divide-border">
            {group.rows.map(({ key, label, hint }) => (
              <div key={key} className="flex min-h-[56px] items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <Label htmlFor={`pref-${key}`} className="text-sm">
                    {label}
                    {savingKey === key && <span className="ml-2 text-xs text-muted-foreground">Enregistrement…</span>}
                  </Label>
                  <p className="text-xs text-muted-foreground">{hint}</p>
                </div>
                <Switch id={`pref-${key}`} checked={prefs[key]} onCheckedChange={(v) => onSave({ [key]: v })} />
              </div>
            ))}
            {group.zonesLink && (
              <Link
                to="/settings?section=alerts"
                className="flex min-h-[56px] items-center justify-between gap-3 py-2 text-sm text-foreground"
              >
                <span className="min-w-0">
                  <span className="block font-medium">Mes zones d'alerte</span>
                  <span className="block text-xs text-muted-foreground">Annonces et coups de main publiés dans vos zones.</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      ))}

      {/* Lot X3c : appliqué par notify-new-message et send-transactional-email
          (supabase/functions/_shared/notification-preferences.ts). */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-4">
        <div className="min-w-0">
          <Label className="text-sm">Rythme des emails de messages</Label>
          <p className="text-xs text-muted-foreground">Un email par conversation au plus sur cette durée.</p>
        </div>
        <Select value={prefs.message_email_delay} onValueChange={(v) => onSave({ message_email_delay: v })}>
          <SelectTrigger className="w-48" aria-label="Rythme des emails de messages"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="30min">Toutes les 30 min</SelectItem>
            <SelectItem value="1h">Toutes les heures</SelectItem>
            <SelectItem value="3h">Toutes les 3 heures</SelectItem>
            <SelectItem value="never">Jamais</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="pt-3 border-t border-border">
        <Button variant="link" size="sm" className="px-0 gap-1 min-h-[44px]" asChild>
          <Link to="/email-preferences">
            Voir tous les types d'emails
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <div className="pt-4 border-t border-border">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Vos rendez-vous email
        </p>
        <EmailDigestCard />
      </div>
    </div>
    <div className="mt-8"><AdminTeamAlertsSection /></div>
  </section>
);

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
    <section>
      <SectionHeader
        icon={Shield}
        title="Gardien d'urgence"
        description="Recevez les demandes de garde de dernière minute quand votre profil est éligible."
      />
      {state === null ? (
        <div className="h-16 rounded-xl border border-border bg-muted/30 animate-pulse" aria-hidden="true" />
      ) : (
        <SitterEmergencyCardCompact
          hasEmergencyProfile={state.has}
          completedSits={rep?.completed_sits ?? 0}
          avgRating={rep?.note_moyenne ?? 0}
          reviewsCount={state.reviews}
        />
      )}
    </section>
  );
};



const PrivacySection = ({ prefs, onSave }: any) => (
  <section>
    <SectionHeader icon={EyeOff} title="Confidentialité" description="Qui peut voir votre profil et vos informations." />
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <Label className="text-sm">Visibilité de mon profil</Label>
          <Select value={prefs.profile_visibility} onValueChange={(v) => onSave({ profile_visibility: v, profile_visibility_seen_at: new Date().toISOString() })}>
            <SelectTrigger className="w-full sm:w-72" aria-label="Visibilité de mon profil"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Visible par tous, y compris Google</SelectItem>
              <SelectItem value="members">Seulement les membres connectés</SelectItem>
              <SelectItem value="verified">Seulement les membres vérifiés</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className="text-xs text-muted-foreground">
          {prefs.profile_visibility === "all"
            ? "Votre prénom, votre photo, votre ville et votre présentation sont visibles par tous, y compris les moteurs de recherche. "
            : "Votre profil n'est plus visible des visiteurs ni des moteurs de recherche (le retrait des résultats peut prendre quelques semaines). "}
          Votre nom, votre email et votre adresse ne sont jamais publics.{" "}
          <a href="/confidentialite#visibilite" className="text-primary hover:underline">Ce qui est visible publiquement</a>
        </p>
      </div>

      <GradeSettingRow />
      <RewardsSettingRows />

      <div className="flex items-center justify-between">
        <Label htmlFor="pref-show-last-seen" className="text-sm">Afficher ma dernière connexion</Label>
        <Switch id="pref-show-last-seen" checked={prefs.show_last_seen} onCheckedChange={(v) => onSave({ show_last_seen: v })} />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="pref-content-highlight" className="text-sm">Mise en avant de mes contenus</Label>
          <Switch id="pref-content-highlight" aria-describedby="pref-content-highlight-help" checked={prefs.content_highlight} onCheckedChange={(v) => onSave({ content_highlight: v })} />
        </div>
        <p id="pref-content-highlight-help" className="text-xs text-muted-foreground">
          {prefs.content_highlight
            ? "Guardiens peut montrer un extrait de vos avis ou l'une de vos annonces, avec votre prénom et votre commune, sur son accueil, dans ses emails et sur ses réseaux. "
            : "Guardiens ne met plus vos contenus en avant. Vos annonces et vos avis restent visibles à leur place habituelle. "}
          Une photo de vous demande toujours votre accord à part.{" "}
          <a href="/cgu?version=11#mise-en-avant" className="text-primary hover:underline">En savoir plus</a>
        </p>
      </div>

      <BlockedMembersCard />
    </div>
  </section>
);

const ThemeSection = () => {
  const { theme, setTheme } = useTheme();
  return (
    <section>
      <SectionHeader icon={Sun} title="Apparence" description="Certaines pages gardent toujours le mode clair." />
      <ToggleGroup type="single" value={theme} onValueChange={(v) => v && setTheme(v as any)}>
        <ToggleGroupItem value="light" aria-label="Mode clair" className="gap-2">
          <Sun className="h-4 w-4" /> Clair
        </ToggleGroupItem>
        <ToggleGroupItem value="dark" aria-label="Mode sombre" className="gap-2">
          <Moon className="h-4 w-4" /> Sombre
        </ToggleGroupItem>
        <ToggleGroupItem value="system" aria-label="Système" className="gap-2">
          <Monitor className="h-4 w-4" /> Système
        </ToggleGroupItem>
      </ToggleGroup>
    </section>
  );
};

const ALMA_OPTIONS: { value: AlmaFrequency; label: string; description: string }[] = [
  {
    value: "silent",
    label: "Silencieuse",
    description: "Alma répond quand vous l'appelez. Vous restez maître du tempo.",
  },
  {
    value: "low",
    label: "Peu bavarde",
    description: "Seulement l'essentiel : des conseils utiles, liés à ce que vous faites.",
  },
  {
    value: "balanced",
    label: "Modérée (recommandée)",
    description: "Un conseil au maximum toutes les 3 minutes, conseils utiles et petites touches d'ambiance.",
  },
  {
    value: "talkative",
    label: "Bavarde",
    description: "Un conseil possible toutes les minutes, toutes les familles de contenu.",
  },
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
    label: "Maison & saison",
    types: [
      { id: "home_care_tip", label: "Entretien de la maison" },
      { id: "seasonal_advice", label: "Conseils de saison" },
    ],
  },
  {
    label: "Entraide & communauté",
    types: [
      { id: "mutual_aid_tip", label: "Entraide" },
      { id: "city_did_you_know", label: "Le saviez-vous, ville" },
    ],
  },
  {
    label: "Ton & ambiance",
    types: [
      { id: "animal_humor", label: "Humour animalier" },
      { id: "social_stat", label: "Statistiques communautaires" },
      // Lot A7 : bulles des moments du carnet (première annonce, première garde...).
      { id: "alma_moment", label: "Moments de notre carnet" },
    ],
  },
];

const AlmaFrequencySection = () => {
  const { user } = useAuth();
  const { frequency, loading, setFrequency } = useAlmaFrequency();
  const { hidden, setHidden } = useAlmaHidden();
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

  const nudgeEnabled = !muted.has("usage_nudge");

  return (
    <section className="space-y-8">
      <div>
        <SectionHeader
          icon={MessageCircle}
          title="Afficher Alma"
          description="Le dock d'Alma peut être complètement masqué. Vous pouvez le réafficher à tout moment ici."
        />
        <label className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={!hidden}
            onChange={(e) => setHidden(!e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
          />
          <span>
            <span className="text-sm font-semibold">Afficher Alma dans l'application</span>
            <span className="block text-xs text-muted-foreground mt-0.5">
              Décochez pour masquer complètement le dock. La fréquence ci-dessous reste conservée si vous réactivez l'affichage.
            </span>
          </span>
        </label>
      </div>

      <div>

        <SectionHeader
          icon={MessageCircle}
          title="Fréquence d'Alma"
          description="Réglez à quel point la narratrice Guardiens prend la parole dans votre parcours."
        />
        <div className="space-y-3" aria-busy={loading}>
          {ALMA_OPTIONS.map((opt) => {
            const active = frequency === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFrequency(opt.value)}
                aria-pressed={active}
                className={`w-full text-left rounded-lg border p-4 transition-colors ${
                  active
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:bg-accent"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{opt.label}</span>
                  {active && (
                    <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{opt.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <SectionHeader
          icon={MessageCircle}
          title="Types de conseils"
          description="Choisissez les catégories qu'Alma peut vous partager. Une catégorie décochée reste silencieuse, y compris quand vous sollicitez Alma."
        />
        <div className="space-y-5" aria-busy={!mutedLoaded}>
          {ALMA_CATEGORY_GROUPS.map((group) => (
            <div key={group.label} className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm font-semibold mb-3">{group.label}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.types.map((t) => {
                  const enabled = !muted.has(t.id);
                  return (
                    <label
                      key={t.id}
                      className="flex items-center gap-2 text-sm cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) => toggleCategory(t.id, e.target.checked)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
                      />
                      <span>{t.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="rounded-lg border border-border bg-card p-4">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={nudgeEnabled}
                onChange={(e) => toggleCategory("usage_nudge", e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
              />
              <span>
                <span className="text-sm font-semibold">Rappels d'utilisation</span>
                <span className="block text-xs text-muted-foreground mt-0.5">
                  Petites incitations d'Alma pour vous rappeler une action utile (compléter votre profil, publier une annonce…).
                </span>
              </span>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};

const BillingSection = ({ user }: { user: any }) => {
  const isSitter = user?.role === "sitter" || user?.role === "both";
  return (
    <section>
      <SectionHeader icon={CreditCard} title="Gratuité" description="Guardiens est gratuit pour tous les membres." />
      <div className="space-y-4">
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <p className="text-sm font-medium">Espace propriétaire</p>
          <p className="text-xs text-muted-foreground mt-1">Guardiens est gratuit.</p>
        </div>

        {isSitter && (
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <p className="text-sm font-medium">Espace gardien</p>
            <p className="text-xs text-muted-foreground mt-1">
              Guardiens est gratuit.
            </p>
          </div>
        )}

        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <p className="text-sm font-medium">Entraide</p>
          <p className="text-xs text-muted-foreground mt-1">Guardiens est gratuit, entraide comprise.</p>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <Button variant="outline" size="sm" asChild className="gap-2">
            <Link to="/tarifs">
              Voir nos engagements
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

const DataSection = ({ onExport, exporting }: any) => (
  <section>
    <SectionHeader icon={Download} title="Mes données" description="Recevez une copie de vos données dans un fichier (RGPD)." />
    <Button variant="outline" onClick={onExport} disabled={exporting} className="gap-2">
      <Download className="h-4 w-4" />
      {exporting ? "Export en cours..." : "Exporter mes données (JSON)"}
    </Button>
    <p className="text-xs text-muted-foreground mt-3">
      Le fichier contient votre profil, vos logements et animaux, vos gardes, candidatures, avis et messages, l'entraide, les sorties, les balades, vos galeries (adresses des photos), vos points, vos alertes et vos réglages. Pour vos échanges avec Alma ou toute autre donnée,{" "}
      <Link to="/contact" className="text-primary underline underline-offset-2">écrivez-nous</Link>.
    </p>
  </section>
);

const HelpSection = () => (
  <section>
    <SectionHeader icon={HelpCircle} title="Aide et liens utiles" description="Documentation, conditions et présentation de la plateforme." />
    <ul className="space-y-1">
      {[
        { to: "/dashboard?tour=true", label: "Revoir la présentation de Guardiens" },
        { to: "/faq", label: "Foire aux questions" },
        { to: "/mentions-legales", label: "Mentions légales" },
        { to: "/cgu", label: "Conditions générales d'utilisation" },
        { to: "/cgs", label: "Conditions générales de services" },
        { to: "/confidentialite", label: "Politique de confidentialité" },
        { to: "/cookies", label: "Politique cookies" },
        { to: "/contact", label: "Nous contacter" },
      ].map(({ to, label }) => (
        <li key={to}>
          <Link
            to={to}
            className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm hover:bg-accent transition-colors"
          >
            <span>{label}</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

const DangerSection = ({ user, activeCommitmentsCount, onRequestDelete }: any) => {
  return (
    <section className="rounded-xl border border-destructive/30 bg-destructive/5 -m-1 p-5">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="h-5 w-5 text-destructive" />
        <h2 className="font-heading text-lg font-semibold text-destructive">Supprimer mon compte</h2>
      </div>
      <p className="text-sm text-foreground/80 mb-4">
        La suppression de votre compte est <strong>immédiate et irréversible</strong>. Vos données personnelles sont effacées sur-le-champ. Votre adresse email est gardée à part pendant un an, comme preuve de votre demande, puis effacée.
      </p>

      {activeCommitmentsCount !== null && activeCommitmentsCount > 0 && (
        <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm mb-3">
          <p className="font-medium text-warning">
            {activeCommitmentsCount} engagement{activeCommitmentsCount > 1 ? "s" : ""} actif{activeCommitmentsCount > 1 ? "s" : ""}
          </p>
          <p className="text-xs text-foreground/80 mt-1">
            Vous devez d'abord finaliser ou annuler vos gardes confirmées et candidatures en attente.
          </p>
        </div>
      )}
      <Button
        variant="outline"
        size="sm"
        className="text-destructive border-destructive/30 hover:bg-destructive/10 gap-2"
        onClick={onRequestDelete}
        disabled={(activeCommitmentsCount ?? 0) > 0}
      >
        <Trash2 className="h-4 w-4" />
        Supprimer mon compte
      </Button>
    </section>
  );
};

export default Settings;
