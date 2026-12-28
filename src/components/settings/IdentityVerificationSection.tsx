import { fetchMyProfile } from "@/lib/myProfile";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Upload, CheckCircle2, Clock, AlertCircle, ShieldCheck, History } from "lucide-react";
import { compressImageFile } from "@/lib/compressImage";
import { convertHeicToJpeg, isHeicFile } from "@/lib/heicToJpeg";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { trackEvent } from "@/lib/analytics";
import { DAILY_VERIFY_LIMIT, describeVerifyError, quotaMessage } from "@/lib/identityVerifyError";

const IdentityVerificationSection = ({ user }: { user: any }) => {
  const [status, setStatus] = useState<string>("not_submitted");
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [uploadingSelfie, setUploadingSelfie] = useState(false);
  const [converting, setConverting] = useState(false);
  // Lot IDN1 : le nom de la pièce est comparé à celui du compte.
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [askNames, setAskNames] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const lastRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetchMyProfile(user.id!, { fresh: true }),
      supabase
        .from("identity_verification_logs" as any)
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10),
    ]).then(async ([profileRes, logsRes]) => {
      if (profileRes.data) {
        const data = profileRes.data as any;
        const docUrl = data.identity_document_url || null;
        const selfie = data.identity_selfie_url || null;
        let currentStatus: string = data.identity_verified
          ? "verified"
          : data.identity_verification_status || "not_submitted";

        // Self-heal : document présent mais statut « non soumis » (dossier orphelin).
        // On propose une reprise silencieuse en un aller-retour pour que l'admin
        // voie le dossier immédiatement.
        if (!data.identity_verified && currentStatus === "not_submitted" && docUrl) {
          const { error: healErr } = await supabase
            .from("profiles")
            .update({ identity_verification_status: "pending" } as any)
            .eq("id", user.id);
          if (!healErr) {
            currentStatus = "pending";
            toast.info("Votre document précédent a bien été enregistré, il est en cours de vérification.");
          }
        }

        setFirstName((v) => v || data.first_name?.trim() || "");
        setLastName((v) => v || data.last_name?.trim() || "");
        setStatus(currentStatus);
        setDocumentUrl(docUrl);
        setSelfieUrl(selfie);
        const ctaSource = new URLSearchParams(window.location.search).get("src");
        if (ctaSource) {
          void trackEvent("identity_cta_clicked", {
            source: ctaSource,
            metadata: { status: currentStatus, has_document: !!docUrl },
          });
        }
        void trackEvent("identity_section_viewed", {
          source: "settings",
          metadata: { status: currentStatus, has_document: !!docUrl, has_selfie: !!selfie },
        });
      }
      setLogs((logsRes.data as any[]) || []);
      setLoaded(true);
    });
  }, [user]);


  const recentLogs = logs.filter((log: any) => {
    const logDate = new Date(log.created_at);
    return Date.now() - logDate.getTime() < 24 * 60 * 60 * 1000;
  });
  const todayAttempts = recentLogs.length;
  const rateLimited = todayAttempts >= DAILY_VERIFY_LIMIT;
  // Le compteur est glissant : il repart 24h après la plus ancienne tentative.
  const quotaResetAt = recentLogs.length
    ? new Date(
        Math.min(...recentLogs.map((l: any) => new Date(l.created_at).getTime())) + 24 * 60 * 60 * 1000,
      )
    : null;


  const validateFile = (file: File, maxMb: number = 10): string | null => {
    if (file.size > maxMb * 1024 * 1024) return `Le fichier ne doit pas dépasser ${maxMb} Mo.`;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf", "image/heic", "image/heif"];
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!allowedTypes.includes(file.type) && !["heic", "heif"].includes(ext)) {
      return `Votre fichier n'a pas pu être envoyé. Vérifiez le format (JPG, PNG, PDF, HEIC converti automatiquement) et la taille (max ${maxMb} Mo).`;
    }
    return null;
  };

  const choosePhoto = () => {
    if (!firstName.trim() || !lastName.trim()) {
      setAskNames(true);
      (firstName.trim() ? lastRef : firstRef).current?.focus();
      return;
    }
    fileRef.current?.click();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // La même photo peut être choisie une seconde fois.
    e.target.value = "";
    if (!file || !user) return;
    if (rateLimited) {
      toast.error(quotaMessage(todayAttempts, quotaResetAt));
      void trackEvent("identity_upload_failed", {
        source: "settings",
        metadata: { kind: "document", stage: "quota", reason: "daily_limit" },
      });
      return;
    }
    void trackEvent("identity_file_picked", {
      source: "settings",
      metadata: { kind: "document", mime: file.type || "unknown", size_kb: Math.round(file.size / 1024) },
    });
    const validationError = validateFile(file);
    if (validationError) {
      toast.error(validationError);
      void trackEvent("identity_upload_failed", {
        source: "settings",
        metadata: { kind: "document", stage: "validation", reason: validationError.slice(0, 160) },
      });
      return;
    }

    // Le bucket refuse le HEIC : conversion en JPEG avant tout, sinon on
    // n'envoie rien plutôt que d'échouer à l'upload.
    let source = file;
    if (isHeicFile(file)) {
      setConverting(true);
      try {
        source = await convertHeicToJpeg(file);
      } catch (err) {
        setConverting(false);
        logger.error("HEIC conversion failed", { err: err instanceof Error ? err.message : String(err) });
        toast.error("Cette photo est au format HEIC et n'a pas pu être convertie. Prenez la photo en JPEG (réglage Appareil photo, Format, Plus compatible) ou enregistrez l'image en JPG, puis réessayez.");
        void trackEvent("identity_upload_failed", {
          source: "settings",
          metadata: { kind: "document", stage: "heic_conversion", reason: err instanceof Error ? err.message.slice(0, 160) : String(err).slice(0, 160) },
        });
        return;
      }
      setConverting(false);
    }

    if (source.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setPreviewUrl(ev.target?.result as string);
      reader.readAsDataURL(source);
    } else setPreviewUrl(null);

    setUploading(true);
    setUploadProgress(10);
    try {
      const toUpload = source.type === "application/pdf" ? source : await compressImageFile(source, 5, 2048);
      setUploadProgress(30);
      const finalExt = toUpload.name.split(".").pop();
      const path = `${user.id}/identity-document.${finalExt}`;
      setUploadProgress(50);
      await supabase.storage.from("identity-documents").remove([path]);
      const { error: uploadError } = await supabase.storage
        .from("identity-documents")
        .upload(path, toUpload, { upsert: true, contentType: toUpload.type || undefined });
      if (uploadError) throw uploadError;
      setUploadProgress(80);
      const { error: profileErr } = await supabase.from("profiles").update({
        identity_document_url: path,
        identity_verification_status: "pending",
      } as any).eq("id", user.id);
      if (profileErr) {
        // On remonte l'erreur explicitement plutôt que de la masquer : l'utilisateur
        // pourra réessayer, et le document déjà uploadé sera raccroché au prochain
        // chargement grâce au self-heal ci-dessus.
        throw new Error(`Enregistrement du dossier impossible : ${profileErr.message}`);
      }
      setUploadProgress(90);
      setStatus("pending");
      setDocumentUrl(path);
      toast.info("Document envoyé ! Vérification en cours...");
      void trackEvent("identity_document_submitted", {
        source: "settings",
        metadata: { step: 1, has_selfie: !!selfieUrl },
      });
      if (selfieUrl) {
        void trackEvent("identity_dossier_completed", { source: "settings", metadata: { status: "pending" } });
      }


      try {
        const { data: verifyResult, error: verifyError } = await supabase.functions.invoke("verify-identity", { body: { firstName: firstName.trim(), lastName: lastName.trim() } });
        if (verifyError) throw verifyError;
        const newStatus = verifyResult?.status || (verifyResult?.verified ? "verified" : "needs_review");
        setStatus(newStatus);
        if (newStatus === "verified") {
          toast.success("Identité vérifiée avec succès !");
          void trackEvent("identity_verified", { source: "settings", metadata: { channel: "auto" } });
        } else {
          toast.info("Pièce reçue. Une personne de l'équipe la relit et vous répond.");
          void trackEvent("identity_auto_check_failed", {
            source: "settings",
            metadata: { status: newStatus, reason_kind: "needs_review" },
          });
        }
      } catch (verifyErr) {
        // Un quota atteint n'est pas une panne : chaque motif a son message.
        const anyErr = verifyErr as { context?: { status?: number; text?: () => Promise<string> }; message?: string };
        let body = "";
        try {
          body = (await anyErr?.context?.text?.()) || "";
        } catch {
          body = "";
        }
        const info = describeVerifyError(
          { status: anyErr?.context?.status, body, message: anyErr?.message },
          { attempts: todayAttempts + 1, resetAt: quotaResetAt },
        );
        if (info.tone === "error") toast.error(info.message);
        else toast.warning(info.message);
        void trackEvent("identity_auto_check_failed", {
          source: "settings",
          metadata: { status: "pending", reason_kind: info.kind },
        });
      }

      setUploadProgress(100);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      logger.error("Settings upload error", { err: msg });
      void trackEvent("identity_upload_failed", {
        source: "settings",
        metadata: { kind: "document", stage: "upload", reason: msg.slice(0, 200) },
      });
      // Vrai message d'erreur (au lieu du générique trompeur qui faisait croire
      // à Sophie & co que leur fichier était dans un mauvais format).
      toast.error(`Envoi impossible : ${msg.slice(0, 160)}`);
      setPreviewUrl(null);
    }
    setTimeout(() => setUploadProgress(0), 1000);
    setUploading(false);
  };

  const handleSelfieUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    void trackEvent("identity_file_picked", {
      source: "settings",
      metadata: { kind: "selfie", mime: file.type || "unknown", size_kb: Math.round(file.size / 1024) },
    });
    const validationError = validateFile(file, 25);
    if (validationError) {
      toast.error(validationError);
      void trackEvent("identity_upload_failed", {
        source: "settings",
        metadata: { kind: "selfie", stage: "validation", reason: validationError.slice(0, 160) },
      });
      return;
    }
    let source = file;
    if (isHeicFile(file)) {
      setConverting(true);
      try {
        source = await convertHeicToJpeg(file);
      } catch (err) {
        setConverting(false);
        logger.error("HEIC conversion failed", { err: err instanceof Error ? err.message : String(err) });
        toast.error("Cette photo est au format HEIC et n'a pas pu être convertie. Prenez la photo en JPEG (réglage Appareil photo, Format, Plus compatible) ou enregistrez l'image en JPG, puis réessayez.");
        return;
      }
      setConverting(false);
    }
    if (source.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setSelfiePreview(ev.target?.result as string);
      reader.readAsDataURL(source);
    }
    setUploadingSelfie(true);
    try {
      const toUpload = await compressImageFile(source, 5, 2048);
      const finalExt = toUpload.name.split(".").pop();
      const path = `${user.id}/identity-selfie.${finalExt}`;
      await supabase.storage.from("identity-documents").remove([path]);
      const { error: uploadError } = await supabase.storage
        .from("identity-documents")
        .upload(path, toUpload, { upsert: true, contentType: toUpload.type || undefined });
      if (uploadError) throw uploadError;
      const { error: selfieError } = await supabase.from("profiles").update({ identity_selfie_url: path } as any).eq("id", user.id);
      if (selfieError) throw selfieError;
      setSelfieUrl(path);
      toast.success("Selfie envoyé !");
      void trackEvent("identity_selfie_submitted", {
        source: "settings",
        metadata: { step: 2, status },
      });
      if (documentUrl) {
        void trackEvent("identity_dossier_completed", { source: "settings", metadata: { status } });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Envoi impossible : ${msg.slice(0, 160)}`);
      void trackEvent("identity_upload_failed", {
        source: "settings",
        metadata: { kind: "selfie", stage: "upload", reason: msg.slice(0, 200) },
      });
      setSelfiePreview(null);
    }
    setUploadingSelfie(false);
  };

  if (!loaded) return null;

  const statusConfig: Record<string, { icon: React.ElementType; label: string; desc: string; color: string }> = {
    not_submitted: { icon: Upload, label: "Non vérifiée", desc: "Envoyez une pièce d'identité pour afficher le badge Identité vérifiée sur votre profil.", color: "text-muted-foreground" },
    pending: { icon: Clock, label: "Vérification en cours", desc: "Votre pièce est bien arrivée, sa vérification est en cours.", color: "text-warning" },
    needs_review: { icon: Clock, label: "Pièce en cours de vérification", desc: "Une personne de l'équipe relit votre pièce et vous répond. Vous pouvez aussi envoyer une photo plus nette.", color: "text-warning" },
    rejected: { icon: AlertCircle, label: "Nouvelle photo attendue", desc: "Envoyez une photo nette de votre pièce d'identité entière, avec toutes les informations bien lisibles.", color: "text-destructive" },
    verified: { icon: CheckCircle2, label: "Identité vérifiée", desc: "Votre identité a été vérifiée. Le badge Identité vérifiée est affiché sur votre profil.", color: "text-success" },
  };


  const baseCfg = statusConfig[status] || statusConfig.not_submitted;
  // Statut vérifié mais dossier incomplet : on reconnaît l'acquis et on invite à finir.
  const cfg = status === "verified" && !selfieUrl
    ? { ...baseCfg, label: "Pièce d'identité validée", desc: "Votre pièce d'identité est validée. Il reste un selfie pour compléter votre dossier et rassurer davantage les membres." }
    : baseCfg;
  const StatusIcon = cfg.icon;

  return (
    <section id="verification">
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <h2 className="font-heading text-lg font-semibold">Vérification d'identité</h2>
      </div>

      <div className="rounded-xl border border-border p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            status === "verified" ? "bg-success/15" :
            (status === "pending" || status === "needs_review") ? "bg-warning/15" :
            status === "rejected" ? "bg-destructive/15" :
            "bg-muted"
          }`}>
            <StatusIcon className={`h-5 w-5 ${cfg.color}`} />

          </div>
          <div>
            <p className={`text-sm font-medium ${cfg.color}`}>{cfg.label}</p>
            <p className="text-sm text-foreground mt-0.5">{cfg.desc}</p>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Ce que couvre la mention « identité vérifiée » : une pièce d'identité officielle au nom du membre a été fournie et contrôlée. C'est un signal de confiance parmi d'autres : vos échanges et votre rencontre le complètent.
            </p>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Un outil d'intelligence artificielle lit la pièce et compare le nom. Si tout est clair, elle est validée tout de suite ; sinon, une personne de l'équipe la relit et décide. La photo et le nom sont effacés 30 jours après la décision. Le badge reste.
            </p>
          </div>
        </div>

        {status !== "verified" && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="identity-first">Votre prénom, comme sur la pièce</Label>
                <Input id="identity-first" ref={firstRef} value={firstName} maxLength={80} autoComplete="given-name" className="h-12 text-base"
                  aria-invalid={askNames && !firstName.trim()} aria-describedby="identity-names-help" onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="identity-last">Votre nom, comme sur la pièce</Label>
                <Input id="identity-last" ref={lastRef} value={lastName} maxLength={80} autoComplete="family-name" className="h-12 text-base"
                  aria-invalid={askNames && !lastName.trim()} aria-describedby="identity-names-help" onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>
            {askNames && (!firstName.trim() || !lastName.trim())
              ? <p id="identity-names-help" role="alert" className="text-sm text-destructive">Écrivez votre prénom et votre nom, puis choisissez votre photo.</p>
              : <p id="identity-names-help" className="text-sm text-muted-foreground">Votre nom reste entre vous et l'équipe.</p>}

            {uploadProgress > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Envoi en cours...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            {previewUrl && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Aperçu du document :</p>
                <img src={previewUrl} alt="Aperçu" className="max-h-40 rounded-lg border border-border object-contain" />
              </div>
            )}

            <input ref={fileRef} type="file" aria-label="Photo de ma pièce d'identité" tabIndex={-1} accept="image/jpeg,image/png,image/webp,application/pdf,image/heic,image/heif,.heic,.heif" onChange={handleUpload} disabled={uploading || converting} className="hidden" />
            <Button size="sm" className="h-12 w-full gap-2 px-5 text-base sm:w-auto" disabled={uploading || converting || rateLimited} onClick={choosePhoto}>
              <Upload className="h-4 w-4" />
              {rateLimited ? `Quota atteint (${DAILY_VERIFY_LIMIT}/24 h)` :
               converting ? "Conversion de la photo..." :
               uploading ? "Envoi en cours..." :
               status === "not_submitted" ? "Choisir ma photo" : "Choisir une nouvelle photo"}
            </Button>
            <p className="text-sm text-muted-foreground">
              Carte d'identité, passeport, permis ou titre de séjour, en photo ou en PDF, 10 Mo au plus. Un filigrane « Guardiens » est bienvenu.
            </p>

            {rateLimited && (
              <p className="text-xs text-destructive">Vous avez atteint la limite de 5 vérifications par jour. Réessayez demain.</p>
            )}
          </div>
        )}

        {(status !== "verified" || (documentUrl && !selfieUrl)) && (
          <div className={`space-y-2 ${status !== "verified" ? "pt-3 mt-4 border-t border-border" : ""}`}>
            <p className="text-sm font-medium text-foreground">Pour aller plus loin, optionnel : selfie de vérification</p>
            <p className="text-xs text-muted-foreground">
              Votre pièce d'identité suffit à valider votre identité. Le selfie est facultatif : il ajoute un signal de confiance supplémentaire, visible par les membres.
            </p>
            <p className="text-xs text-muted-foreground">
              {documentUrl
                ? "Prenez un selfie pour confirmer que la pièce vous appartient. Formats : JPG, PNG, WebP (HEIC converti automatiquement)"
                : "Envoyez d'abord votre pièce d'identité pour débloquer le selfie."}
            </p>
            {selfiePreview && (
              <img src={selfiePreview} alt="Aperçu selfie" className="max-h-32 rounded-lg border border-border object-contain" />
            )}
            <label className="block">
              <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" capture="user" onChange={handleSelfieUpload} disabled={uploadingSelfie || !documentUrl} className="hidden" />
              <Button variant="outline" size="sm" className="gap-2 cursor-pointer" disabled={uploadingSelfie || !documentUrl} asChild>
                <span>
                  <Upload className="h-4 w-4" />
                  {!documentUrl ? "Pièce d'identité requise" :
                   converting ? "Conversion de la photo..." :
                   uploadingSelfie ? "Envoi en cours..." :
                   selfieUrl ? "Changer le selfie" : "Prendre / envoyer un selfie"}
                </span>
              </Button>
            </label>
          </div>
        )}
      </div>

      {logs.length > 0 && (
        <div className="mt-5 rounded-xl border border-border p-5">
          <div className="flex items-center gap-2 mb-3">
            <History className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">Historique des vérifications</h3>
          </div>
          <div className="space-y-2">
            {logs.map((log: any) => {
              const isVerified = log.result === "verified";
              const isRefused = log.result === "rejected";
              const docTypeLabels: Record<string, string> = {
                passport: "Passeport", national_id: "Carte d'identité",
                drivers_license: "Permis de conduire", residence_permit: "Titre de séjour",
                other: "Autre document", not_a_document: "Non reconnu",
              };
              return (
                <div key={log.id} className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                  isVerified ? "border-success/30 bg-success/5" : isRefused ? "border-destructive/30 bg-destructive/5" : "border-warning/30 bg-warning/5"
                }`}>
                  {isVerified ? <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" /> : !isRefused ? <Clock className="h-4 w-4 text-warning mt-0.5 shrink-0" /> : <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-medium ${isVerified ? "text-success" : isRefused ? "text-destructive" : "text-foreground"}`}>
                        {isVerified ? "Validée" : isRefused ? "Nouvelle photo demandée" : "Relue par l'équipe"}
                      </span>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {format(new Date(log.created_at), "d MMM yyyy · HH:mm", { locale: fr })}
                      </span>
                    </div>
                    {log.document_type && (
                      <p className="text-xs text-muted-foreground">{docTypeLabels[log.document_type] || log.document_type}</p>
                    )}
                    {isRefused && log.rejection_reason && (
                      <p className="text-xs text-muted-foreground mt-0.5">{log.rejection_reason}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default IdentityVerificationSection;
