/** Lot PRF4 (31/12/2026) : une zone de garde, telle qu'elle se dit dans une phrase (« en Bretagne », « au Portugal »). */
import { CONTINENT_LABELS, countryName, type ContinentCode } from "@/lib/travelZones";
import { DREAM_PLACES } from "@/lib/welcome";

const PLURAL = new Set(["US", "NL", "AE", "PH", "MV", "SC", "KM", "BS", "FJ", "MH", "SB", "KY", "FK", "FO", "VG", "VI", "TC", "CK", "MP"]);
/** Pays et îles qui se disent sans article. */
const BARE = new Set(["MT", "CY", "CU", "MG", "MC", "SG", "SM", "MU", "HT", "TW", "DJ", "BH", "OM", "PR", "HK", "BB", "GD", "DM", "KN", "LC", "VC", "TT", "AG", "AW", "CW", "SX", "BN", "ST", "KI", "NR", "NU", "PW", "TO", "TV", "VU", "WS", "GU", "MO", "AI", "MS", "BM", "GI", "JE", "GG", "YT", "RE", "BL", "MF", "PM", "WF"]);
/** Féminins en apparence, masculins en fait. */
const MASCULINE = new Set(["MX", "MZ", "ZW", "KH", "SR", "BZ"]);
const EXACT: Record<string, string> = { FR: "partout en France", VA: "au Vatican", IM: "sur l'île de Man", MQ: "en Martinique", GP: "en Guadeloupe" };

export function countryInPhrase(code: string): string {
  const name = countryName(code);
  if (EXACT[code]) return EXACT[code];
  if (PLURAL.has(code)) return `aux ${name}`;
  if (BARE.has(code)) return `à ${name}`;
  if (/^[AEIOUÉÎ]/.test(name) || (/e$/.test(name) && !MASCULINE.has(code)) || /^(Nouvelle|Papouasie|Bosnie|Guinée|Polynésie|Sierra|Trinité)/.test(name)) return `en ${name}`;
  return `au ${name}`;
}

export function zoneInPhrase(zone: string): string {
  if (zone === "local") return "près de chez moi";
  if (zone === "world") return "partout dans le monde";
  if (zone === "continent:EU") return "partout en Europe";
  const [kind, code] = zone.split(":");
  if (kind === "region") return DREAM_PLACES.find((d) => d.value === zone)?.label ?? "ailleurs en France";
  return kind === "continent" ? `en ${CONTINENT_LABELS[code as ContinentCode]}` : countryInPhrase(code);
}

const RANK = ["local", "region", "country", "continent", "world"];
/** Du plus proche au plus loin. */
export const byDistance = (a: string, b: string) => RANK.indexOf(a.split(":")[0]) - RANK.indexOf(b.split(":")[0]);
