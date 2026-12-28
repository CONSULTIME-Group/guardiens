#!/usr/bin/env node
/**
 * Lot HYG4 (24/12/2026) : Supabase ne lève pas d'exception. Un appel dont le code ne lit pas
 * `error` fait passer une panne pour un résultat vide ou une réussite.
 *
 * Écritures : aucune hors de ALLOWED_WRITES. Lectures : la dette relevée le 24/12 est figée par
 * fichier (scripts/unchecked-calls-baseline.json), un fichier ne peut que s'améliorer.
 *
 * Usage : node scripts/check-unchecked-calls.mjs [--list | --update]
 */
import { readFileSync, writeFileSync, globSync } from "node:fs";
import ts from "typescript";

const BASELINE = "scripts/unchecked-calls-baseline.json";
/** Écritures sans lecture d'`error`, voulues : raison obligatoire. */
const ALLOWED_WRITES = new Map([
  ["src/lib/analytics.ts", "mesure d'audience, jamais bloquante"],
  ["src/lib/campaignAttribution.ts", "mesure d'audience, jamais bloquante"],
  ["src/pages/Dashboard.tsx", "mesure d'audience, jamais bloquante"],
  ["src/components/owner-profile/OwnerHouseGuideForm.tsx", "échec lu par l'absence de ligne rendue (warnNotSaved)"],
]);

const CALL = /^\(?(?:supabase|sb|client)(?: as any)?\)?[\s\S]{0,14}\.(?:from|rpc)\b/;
const isCall = (node) => ts.isConditionalExpression(node) ? isCall(node.whenTrue) || isCall(node.whenFalse) : ts.isParenthesizedExpression(node) && ts.isConditionalExpression(node.expression) ? isCall(node.expression) : CALL.test(node.getText().slice(0, 80)) && !/^\(?(?:supabase|sb|client)(?: as any)?\)?\s*\.storage/.test(node.getText());
const kindOf = (text) => (/\.(insert|update|upsert|delete)\(/.test(text) ? "write" : "read");

function readsErrorOf(name, scope) {
  return new RegExp(`\\b${name}(?: as any\\))?\\??\\.error\\b|\\(\\s*${name}\\s*[,)]|return ${name}\\b`).test(scope);
}
function scopeText(node) {
  let block = node;
  while (block && !ts.isBlock(block) && !ts.isSourceFile(block)) block = block.parent;
  return block.getText();
}
const bindsError = (pattern) => pattern.elements.some((e) => !!e.dotDotDotToken || (e.propertyName ?? e.name).getText() === "error");

export function findUncheckedCalls(file, code) {
  const src = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found = [];
  const add = (node, kind) => found.push({ line: src.getLineAndCharacterOfPosition(node.getStart()).line + 1, kind });
  const visit = (node) => {
    if (ts.isAwaitExpression(node)) {
      const text = node.expression.getText();
      let parent = node.parent;
      while (ts.isParenthesizedExpression(parent) || ts.isAsExpression(parent)) parent = parent.parent;
      const isDecl = ts.isVariableDeclaration(parent);
      if (isCall(node.expression)) {
        let ok = true;
        if (ts.isExpressionStatement(parent)) ok = false;
        else if (isDecl && ts.isObjectBindingPattern(parent.name)) ok = bindsError(parent.name);
        else if (isDecl) ok = readsErrorOf(parent.name.getText(), scopeText(parent));
        else if (ts.isPropertyAccessExpression(parent)) ok = parent.name.text === "error";
        if (!ok) add(node, kindOf(text));
      } else if (/^Promise\.all(Settled)?\(/.test(text) && isDecl && ts.isArrayBindingPattern(parent.name)) {
        const list = node.expression.arguments[0];
        if (list && ts.isArrayLiteralExpression(list)) parent.name.elements.forEach((element, i) => {
          const call = list.elements[i];
          if (!ts.isBindingElement(element) || !call || !isCall(call)) return;
          const ok = ts.isObjectBindingPattern(element.name) ? bindsError(element.name) : readsErrorOf(element.name.getText(), scopeText(parent));
          if (!ok) add(element, kindOf(call.getText()));
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(src);
  return found;
}

function main() {
  const mode = process.argv[2];
  const files = globSync("src/**/*.{ts,tsx}").filter((f) => !/__tests__|\.test\.|^src\/test\//.test(f)).sort();
  const reads = {};
  const problems = [];
  let total = 0;
  for (const file of files) {
    const found = findUncheckedCalls(file, readFileSync(file, "utf8"));
    if (mode === "--list") for (const f of found) console.log(`${file}:${f.line} ${f.kind}`);
    for (const f of found) if (f.kind === "write" && !ALLOWED_WRITES.has(file)) {
      problems.push(`${file}:${f.line} : écriture sans lecture de « error ». Voir src/lib/checkedWrite.ts.`);
    }
    const n = found.filter((f) => f.kind === "read").length;
    if (n) { reads[file] = n; total += n; }
  }
  if (mode === "--update") { writeFileSync(BASELINE, `${JSON.stringify(reads, null, 2)}\n`); console.log(`Relevé : ${total} lectures dans ${Object.keys(reads).length} fichiers.`); return; }
  if (mode === "--list") return;
  const baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
  for (const [file, n] of Object.entries(reads)) {
    const max = baseline[file] ?? 0;
    if (n > max) problems.push(`${file} : ${n} lecture(s) sans lecture de « error » (${max} au relevé). Lire « error » et montrer LoadFailed, ou passer par useQuery qui lève.`);
  }
  if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
  console.log(`Aucun nouvel appel sans contrôle : ${total} lectures restantes, 0 écriture hors exceptions.`);
}
if (process.argv[1]?.endsWith("check-unchecked-calls.mjs")) main();
