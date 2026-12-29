#!/usr/bin/env node
/** Écrit le tableau à télécharger de l'Observatoire à partir de src/lib/observatoire.ts (lot OBS1). */
import { writeFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { observatoireCsv, OBS_CSV } = await server.ssrLoadModule("/src/lib/observatoire.ts");
writeFileSync(`public${OBS_CSV}`, observatoireCsv());
await server.close();
console.log(`public${OBS_CSV} écrit`);
