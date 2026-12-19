/**
 * Bloc "Gérer cette garde", visible uniquement par le propriétaire.
 * Centralise les actions de gestion : modifier, partager, annuler.
 *
 * Affiché en bas de la page d'annonce pour ne pas polluer la lecture,
 * mais visuellement clair (pas un lien tertiaire microscopique).
 */
import { Link, useLocation } from "@/lib/router-compat";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Share2, XCircle, BookOpen, Settings2, Archive, RotateCcw, Trash2 } from "lucide-react";

interface OwnerSitManagementProps {
  sitId: string;
  propertyId: string;
  status: string;
  /** Indique si la garde peut encore être annulée (confirmed uniquement). */
  canCancel: boolean;
  /** Lot REC3 : garde commencée, le geste devient « Mettre fin à la garde ». */
  inProgress?: boolean;
  onCancelClick: () => void;
  onShareClick?: () => void;
  /** Indique si l'annonce publiée peut être dépubliée (remise en brouillon). */
  canUnpublish?: boolean;
  onUnpublishClick?: () => void;
  /** Indique si l'annonce peut être archivée manuellement (completed/cancelled). */
  canArchive?: boolean;
  onArchiveClick?: () => void;
  /** Lot SUPPR1 : « Supprimer l'annonce », effet selon l'état (src/lib/removeSit.ts). */
  canRemove?: boolean;
  onRemoveClick?: () => void;
}

const OwnerSitManagement = ({
  sitId,
  propertyId,
  status,
  canCancel,
  inProgress = false,
  onCancelClick,
  onShareClick,
  canUnpublish,
  onUnpublishClick,
  canArchive,
  onArchiveClick,
  canRemove,
  onRemoveClick,
}: OwnerSitManagementProps) => {
  // Lot SUPPR2 : #gerer-cette-garde (Alma, formulaire de modification) amène ici.
  const location = useLocation();
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (location.hash !== "#gerer-cette-garde") return;
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    return () => window.clearTimeout(t);
  }, [location.hash]);
  return (
    <section
      ref={ref}
      id="gerer-cette-garde"
      className="mt-10 mb-6 rounded-xl border border-border bg-muted/30 p-5 md:p-6 scroll-mt-24"
      aria-labelledby="owner-management-title"
    >
      <div className="flex items-center gap-2 mb-1">
        <Settings2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <h2 id="owner-management-title" className="font-heading font-semibold text-base">
          Gérer cette garde
        </h2>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Toutes les actions disponibles pour cette annonce.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {status === "archived" ? (
          /* L'éditeur est verrouillé sur une annonce archivée : la seule issue
             utile est le formulaire d'adaptation, qui purge les dates passées. */
          <Button
            variant="outline"
            size="sm"
            asChild
            className="justify-start gap-2"
          >
            <Link to={`/sits/create?from=${sitId}&mode=copy`}>
              <RotateCcw className="h-3.5 w-3.5" />
              Republier
            </Link>
          </Button>
        ) : status !== "completed" && status !== "cancelled" ? (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="justify-start gap-2"
          >
            <Link to={`/sits/${sitId}/edit`}>
              <Pencil className="h-3.5 w-3.5" />
              Modifier
            </Link>
          </Button>
        ) : null}

        <Button
          variant="outline"
          size="sm"
          asChild
          className="justify-start gap-2"
        >
          <Link to={`/house-guide/${propertyId}`}>
            <BookOpen className="h-3.5 w-3.5" />
            Guide maison
          </Link>
        </Button>

        {onShareClick && status === "published" && (
          <Button
            variant="outline"
            size="sm"
            onClick={onShareClick}
            className="justify-start gap-2"
          >
            <Share2 className="h-3.5 w-3.5" />
            Partager
          </Button>
        )}

        {canUnpublish && onUnpublishClick && (
          <Button
            variant="outline"
            size="sm"
            onClick={onUnpublishClick}
            className="justify-start gap-2 text-destructive-text hover:text-destructive-text hover:bg-destructive/10 border-destructive/30 hover:border-destructive/50"
          >
            <XCircle className="h-3.5 w-3.5" />
            Dépublier l'annonce
          </Button>
        )}

        {canArchive && onArchiveClick && (
          <Button
            variant="outline"
            size="sm"
            onClick={onArchiveClick}
            className="justify-start gap-2"
          >
            <Archive className="h-3.5 w-3.5" />
            Archiver l'annonce
          </Button>
        )}

        {canRemove && onRemoveClick && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRemoveClick}
            className="justify-start gap-2 text-destructive-text hover:text-destructive-text hover:bg-destructive/10 border-destructive/30 hover:border-destructive/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Supprimer l'annonce
          </Button>
        )}

        {canCancel && (
          <Button
            variant="outline"
            size="sm"
            onClick={onCancelClick}
            className="justify-start gap-2 text-destructive-text hover:text-destructive-text hover:bg-destructive/10 border-destructive/30 hover:border-destructive/50"
          >
            <XCircle className="h-3.5 w-3.5" />
            {inProgress ? "Mettre fin à la garde" : "Annuler la garde"}
          </Button>
        )}
      </div>

      {canCancel && (
        <p className="text-xs text-muted-foreground mt-3">
          {inProgress
            ? "La garde est en cours. Prévenez d'abord votre gardien : il reçoit aussi une notification dès votre confirmation."
            : "L'annulation est définitive. Le gardien sera notifié immédiatement."}
        </p>
      )}

      {canUnpublish && !canCancel && (
        <p className="text-xs text-muted-foreground mt-3">
          Dépublier remet l'annonce en brouillon : elle ne sera plus visible des gardiens
          mais vous pourrez la republier à tout moment.
        </p>
      )}
    </section>
  );
};

export default OwnerSitManagement;
