/**
 * Lot MASQ1 (26/12/2026) : page /go, par ou passent les liens des emails.
 *
 * Elle chargeait toute l'application pour noter le clic puis rediriger, et la vraie page se
 * chargeait ensuite. Le serveur rend maintenant une page de moins de 2 Ko qui fait la meme chose.
 *
 * Pas de redirection HTTP : le clic se note dans le navigateur, sinon les robots des messageries
 * qui ouvrent les liens seraient comptes comme des clics. Memes regles que
 * src/pages/EmailClickRedirect.tsx, qui reste pour une navigation interne.
 */
const TRACK_URL =
  "https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/track-email-click";

// Lot VOEUX3 : adresses extérieures exactes, une par une, jamais un domaine entier (pas de redirection ouverte).
const EXTERNAL = ["https://youtu.be/6Ex7KECCMMA", "https://fr.trustpilot.com/evaluate/guardiens.fr"];

const SCRIPT = `(function(){
var home="https://guardiens.fr",target=home,q=new URLSearchParams(location.search),mid=q.get("mid")||"",u=q.get("u");
try{if(u){var n=u.replace(/-/g,"+").replace(/_/g,"/"),x=new URL(atob(n+"=".repeat((4-n.length%4)%4)));
if((x.protocol==="https:"||x.protocol==="http:")&&["guardiens.fr","www.guardiens.fr","guardiens.lovable.app"].indexOf(x.hostname)>-1||(x.protocol==="https:"&&${JSON.stringify(EXTERNAL)}.indexOf(x.toString())>-1))target=x.toString()}}catch(e){}
try{if(mid&&u)fetch("${TRACK_URL}?mid="+encodeURIComponent(mid)+"&u="+encodeURIComponent(u),{mode:"no-cors",keepalive:true}).catch(function(){})}catch(e){}
location.replace(target)})();`;

const PAGE = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guardiens</title></head><body style="background:#faf8f5"><script>${SCRIPT}</script><noscript><p><a href="https://guardiens.fr">Continuer sur Guardiens</a></p></noscript></body></html>`;

/** La page /go, ou null quand l'adresse ne la concerne pas. */
export function emailClickPage(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  if (new URL(request.url).pathname.replace(/\/+$/, "") !== "/go") return null;
  return new Response(request.method === "HEAD" ? null : PAGE, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-cache",
      "x-robots-tag": "noindex",
    },
  });
}
