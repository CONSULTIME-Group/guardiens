/**
 * Listes de fichiers à précharger, écrites au build (scripts/vite-plugin-member-preload.mjs).
 * À n'importer que depuis src/app/client-boot.ts, donc dans le fichier d'entrée : elles changent
 * à chaque version. Dans bootSchedule, fichier partagé, elles renommaient aussi le tableau de
 * bord, la fiche, la création d'annonce, à retélécharger après chaque publication (lot VIT14).
 */
export const PRELOAD_LISTS = {
  appLayout: "__P2B_PRELOAD_APPLAYOUT__",
  dashboard: "__P2B_PRELOAD_DASHBOARD__",
  searchSitter: "__P2B_PRELOAD_SEARCH_SITTER__",
  searchOwner: "__P2B_PRELOAD_SEARCH_OWNER__",
};
