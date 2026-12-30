/**
 * Lot VIT14 : liste des fichiers JavaScript et CSS de la version, dans /fichiers-version.json.
 * Le Worker Cloudflare la lit après chaque publication et garde ces fichiers trois jours :
 * Lovable retire ceux de la version précédente, et les copies de pages les citent encore.
 *
 * Correction urgente : mettre l'heure dans scripts/retrait-copies.json
 * ({ "avant": "2026-12-30T15:00:00Z" }). Les copies des versions plus anciennes ne sont plus servies.
 */
import { readFileSync } from "node:fs";

const WITHDRAW = new URL("./retrait-copies.json", import.meta.url);

export function fileListPlugin() {
  return {
    name: "vit14-file-list",
    apply: "build",
    enforce: "post",
    applyToEnvironment: (environment) => environment.name === "client",
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => /^assets\/[\w.-]+\.(?:js|css)$/.test(f)).map((f) => f.slice(7)).sort();
      if (files.length === 0) return;
      const { avant } = JSON.parse(readFileSync(WITHDRAW, "utf8"));
      if (avant !== null && Number.isNaN(Date.parse(avant))) throw new Error(`[vit14] date illisible : ${avant}`);
      this.emitFile({ type: "asset", fileName: "fichiers-version.json", source: JSON.stringify({ avant, files }) });
    },
  };
}
