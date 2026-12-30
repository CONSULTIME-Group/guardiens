import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { storageImageUrl } from "@/lib/storageImage";
import { cn } from "@/lib/utils";

/**
 * Lot PHOTO7 (30/12/2026, demande de Jérémie) : la photo du membre en tirage instantané, bord blanc et bas
 * plus large, comme sur la fiche publique. Sans photo, le tirage est vide et porte un appareil photo.
 * Les petits formats (candidatures, messages, listes) gardent le rond : à 40 px, le bord mangerait le visage.
 */
export default function PhotoPrint({ url, width, className }: { url?: string | null; width: number; className?: string }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [url]);
  const height = Math.round(width * 1.25);
  const edge = width > 100 ? 10 : width > 36 ? 4 : 3;
  return (
    <span
      className={cn("inline-block shrink-0 -rotate-[2.5deg] rounded-[2px] bg-card shadow-[0_1px_2px_rgba(60,45,25,.18),0_4px_14px_rgba(60,45,25,.18)]", className)}
      style={{ padding: `${edge}px ${edge}px ${edge * (width > 100 ? 3 : 2)}px` }}
      data-photo-print={url && !broken ? "photo" : "vide"}
    >
      {url && !broken ? (
        <img
          src={storageImageUrl(url, { width: width * 2, height: height * 2 })}
          alt=""
          width={width}
          height={height}
          decoding="async"
          onError={() => setBroken(true)}
          className="block object-cover"
          style={{ width, height }}
        />
      ) : (
        <span className="flex items-center justify-center bg-[#EAF1EC] text-primary dark:bg-muted" style={{ width, height }}>
          <Camera aria-hidden="true" strokeWidth={1.7} style={{ width: Math.max(16, width * 0.26), height: Math.max(16, width * 0.26) }} />
        </span>
      )}
    </span>
  );
}
