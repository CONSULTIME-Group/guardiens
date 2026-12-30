/**
 * Numéro et heure de la version, écrits par Vite (vite.config.ts).
 * À n'importer que depuis src/routes/__root.tsx, qui les pose dans la page. Dans un fichier
 * partagé, ils changent son nom et celui de tous les fichiers qui le citent : une publication
 * faisait retélécharger 215 fichiers aux membres (lot VIT14, 30/12/2026).
 */
declare const __BUILD_ID__: string;
declare const __BUILD_TIME__: string;

export const BUILD_META = "guardiens-version";
export const BUILD_STAMP: string = [
  typeof __BUILD_ID__ !== "undefined" ? __BUILD_ID__ : "dev",
  typeof __BUILD_TIME__ !== "undefined" ? __BUILD_TIME__ : "",
].join("|");
