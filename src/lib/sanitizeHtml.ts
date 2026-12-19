/**
 * Assainissement du HTML injecte (articles, pages ville).
 * Navigateur : DOMPurify, comme avant. Serveur (lot SSR-B) : la liste blanche de
 * src/lib/ssr/sanitize.server.ts, deposee par src/server.ts. Sans assainisseur serveur
 * disponible, rien n'est rendu plutot que du HTML non verifie.
 */
import DOMPurify from "dompurify";

type DomPurifyConfig = Parameters<typeof DOMPurify.sanitize>[1];

export function sanitizeHtml(html: string, config?: DomPurifyConfig): string {
  if (typeof window === "undefined") {
    const onServer = (globalThis as { __guardiensSanitize?: (h: string) => string }).__guardiensSanitize;
    return onServer ? onServer(html) : "";
  }
  return (config ? DOMPurify.sanitize(html, config) : DOMPurify.sanitize(html)) as unknown as string;
}
