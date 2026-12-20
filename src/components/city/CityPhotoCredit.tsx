import { wikimediaCredit } from "@/lib/wikimediaCredit";

/** Ligne de crédit sous la photo d'une page ville, quand elle vient de Wikimedia Commons. */
export default function CityPhotoCredit({ url, className = "" }: { url: string | null | undefined; className?: string }) {
  const credit = wikimediaCredit(url);
  if (!credit) return null;
  return (
    <p className={`mt-1.5 text-right text-xs text-muted-foreground ${className}`}>
      Photo :{" "}
      <a href={credit.href} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">
        {credit.label}
      </a>
    </p>
  );
}
