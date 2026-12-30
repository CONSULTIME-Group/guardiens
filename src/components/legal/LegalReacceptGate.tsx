/**
 * Lot J2b : porte de réacceptation des textes légaux (CGU v9, article 15.4).
 *
 * Montée une seule fois pour un membre connecté (App.tsx), chargée seulement
 * à partir de la plus proche date d'effet d'une version à réaccepter.
 * Un appel my_pending_legal_documents par session (cache react-query), puis,
 * s'il reste des documents à accepter, une fenêtre bloquante hors des routes
 * laissées libres par l'article 15.4 (messagerie, paramètres, textes légaux).
 * Une erreur de lecture laisse la navigation ouverte ; une erreur
 * d'enregistrement garde la fenêtre avec un nouvel essai, sans toucher à la
 * session.
 */
import { useId, useState } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { frenchDate } from "@/config/legalVersions";
import { legalAcceptanceSettled } from "@/lib/legalAcceptance";
import {
  CLOSE_ACCOUNT_PATH,
  HIGHLIGHT_SETTING_PATH,
  fetchMyPendingLegalDocuments,
  isReacceptExemptPath,
  reacceptCheckboxLabel,
  recordMyReacceptance,
  type PendingLegalDocument,
} from "@/lib/legalReaccept";

export const LEGAL_PENDING_QUERY_KEY = "legal-pending-documents";

export const REACCEPT_SUMMARY = [
  "Guardiens fournit les outils de mise en relation : les membres restent seuls parties à leurs gardes et à leurs coups de main.",
  "Les règles de garde, d'assurance et d'entraide sont précisées, et la garde d'enfants est exclue de l'entraide.",
  "Tout arrêt ou toute évolution du service est annoncé 30 jours à l'avance.",
] as const;

/** Lot CGU11 : l'essentiel de la version 11, avec le réglage pour s'opposer. */
export const REACCEPT_SUMMARY_V11 = [
  "Guardiens peut montrer un extrait de vos avis ou l'une de vos annonces, avec votre prénom et votre commune, sur son accueil, dans ses emails et sur ses réseaux.",
  "Vous pouvez vous y opposer à tout moment, sans motif, par un réglage dans vos paramètres.",
  "Une photo de vous, une publicité ou un article de presse demandent toujours votre accord à part.",
] as const;

/** Lot CGU12 : l'essentiel de la version 12, les groupes de sortie. */
export const REACCEPT_SUMMARY_V12 = [
  "Vous pouvez rejoindre un groupe de sortie : à deux ou plus, vous choisissez un jour, et une personne du groupe fixe l'heure et le lieu.",
  "L'annonce d'un groupe est publique, sans prénom ni photo. La conversation reste entre ses membres.",
  "Vous répondez oui seulement si vous en avez envie, et vous quittez un groupe à tout moment, sans motif.",
] as const;

const LegalReacceptGate = () => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const checkboxId = useId();
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const queryKey = [LEGAL_PENDING_QUERY_KEY, userId];
  const { data: pending } = useQuery<PendingLegalDocument[]>({
    queryKey,
    enabled: !!userId,
    queryFn: async () => {
      // Une trace Google en cours couvre déjà les versions publiées.
      await legalAcceptanceSettled();
      return fetchMyPendingLegalDocuments();
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  if (!userId || !pending || pending.length === 0) return null;
  if (isReacceptExemptPath(pathname)) return null;

  // Un membre qui n'a jamais accepté les CGS en vigueur lit aussi le résumé des versions précédentes.
  const v11 = pending.some((d) => d.document === "cgu" && Number(d.version) >= 11);
  const v12 = pending.some((d) => d.document === "cgu" && Number(d.version) >= 12);
  const summary = [...(v12 ? REACCEPT_SUMMARY_V12 : []), ...(v11 ? REACCEPT_SUMMARY_V11 : []), ...(!v11 || pending.some((d) => d.document === "cgs") ? REACCEPT_SUMMARY : [])];
  const effectiveOn = pending.map((d) => d.effective_on).sort().pop();

  const handleContinue = async () => {
    if (!checked || saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await recordMyReacceptance();
      queryClient.setQueryData<PendingLegalDocument[]>(queryKey, []);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={() => { /* fenêtre fermée par l'acceptation seulement */ }}>
      <AlertDialogContent
        className="w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto rounded-2xl"
        onEscapeKeyDown={(e) => e.preventDefault()}
        data-testid="legal-reaccept-gate"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl">Nos conditions évoluent</AlertDialogTitle>
          <AlertDialogDescription className="text-foreground/80">
            {effectiveOn
              ? `Depuis le ${frenchDate(effectiveOn)}, de nouvelles versions de nos conditions s'appliquent. L'essentiel :`
              : "De nouvelles versions de nos conditions s'appliquent. L'essentiel :"}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <ul className="list-disc space-y-2 pl-5 text-sm text-foreground/80">
          {summary.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        {v11 && (
          <p className="text-sm">
            <Link to={HIGHLIGHT_SETTING_PATH} className="text-primary underline-offset-2 hover:underline">
              Régler la mise en avant de mes contenus
            </Link>
          </p>
        )}

        <p className="text-sm text-foreground/80">
          Les textes complets :{" "}
          <a href="/cgu" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">
            Conditions Générales d'Utilisation
          </a>{" "}
          et{" "}
          <a href="/cgs" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">
            Conditions Générales de Services
          </a>
          .{" "}
          {v11 && (
            <>
              Notre{" "}
              <a href="/confidentialite" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">
                politique de confidentialité
              </a>{" "}
              change aussi.{" "}
            </>
          )}
          Votre messagerie et vos paramètres restent accessibles.
        </p>

        <div className="flex items-start gap-3">
          <Checkbox
            id={checkboxId}
            checked={checked}
            onCheckedChange={(v) => setChecked(v === true)}
            className="mt-0.5"
          />
          <label htmlFor={checkboxId} className="cursor-pointer text-sm leading-snug text-foreground">
            {reacceptCheckboxLabel()}
          </label>
        </div>

        {failed && (
          <p role="alert" className="text-sm text-destructive">
            L'enregistrement a été interrompu. Vérifiez votre connexion, puis réessayez.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link to={CLOSE_ACCOUNT_PATH} className="text-sm text-muted-foreground underline-offset-2 hover:underline">
            Fermer mon compte
          </Link>
          <Button onClick={handleContinue} disabled={!checked || saving}>
            {failed ? "Réessayer" : "Continuer"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default LegalReacceptGate;
