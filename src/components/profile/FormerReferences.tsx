import { Button } from "@/components/ui/button";

const BIO_MAX = 2000;

interface Props {
  references: string;
  bio: string;
  onAdd: (bio: string) => void;
}

/**
 * Lot PRF1 (30/12/2026) : « Références / gardes passées » n'était lu par aucun
 * écran. 163 gardiens y ont écrit. Leur texte ne se publie pas d'office : le
 * membre l'ajoute à sa présentation, puis enregistre. Rien n'est effacé.
 */
const FormerReferences = ({ references, bio, onAdd }: Props) => {
  const text = (references || "").trim();
  if (!text || (bio || "").includes(text)) return null;
  const next = [(bio || "").trim(), text].filter(Boolean).join("\n\n");
  const fits = next.length <= BIO_MAX;
  return (
    <section className="mt-6 space-y-3 rounded-2xl border border-border bg-muted/40 p-4" aria-labelledby="former-references" data-testid="former-references">
      <h3 id="former-references" className="font-heading text-lg font-semibold">Vos gardes passées, dans vos mots</h3>
      <p className="text-sm text-muted-foreground">
        Les propriétaires ne voyaient pas ce texte. Ajoutez-le à votre présentation pour qu'ils le lisent.
      </p>
      <p className="whitespace-pre-line break-words text-base">{text}</p>
      {fits ? (
        <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => onAdd(next)}>
          Ajouter à ma présentation
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">Votre présentation est déjà longue : copiez ici le passage qui compte le plus.</p>
      )}
    </section>
  );
};

export default FormerReferences;
