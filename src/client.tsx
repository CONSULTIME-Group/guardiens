/**
 * Entrée du navigateur (lot ERR4, 30/12/2026). Même démarrage que celui de TanStack Start, avec une
 * chose en plus : quand React refait une partie de la page, l'endroit part avec l'erreur.
 */
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";
import { rememberRedrawPlace } from "@/lib/errorLogger";

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
    {
      onRecoverableError(error, info) {
        rememberRedrawPlace(error, info.componentStack);
        // Comme React par défaut : l'événement « error » de la page, lu par errorLogger.
        if (typeof reportError === "function") reportError(error);
        else console.error(error);
      },
    },
  );
});
