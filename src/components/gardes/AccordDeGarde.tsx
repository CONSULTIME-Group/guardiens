import { useRef, useState, useEffect } from "react";
import Head from "@/components/seo/Head";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { trackEvent } from "@/lib/analytics";

import { joinFilled, type AccordDeGardeData, type AccordRuleValue } from "@/lib/accordDeGarde";

interface AccordDeGardeProps {
 garde: AccordDeGardeData;
 role?: "proprio" | "gardien";
 onClose?: () => void;
}

function BoolDisplay({ value }: { value: AccordRuleValue | undefined }) {
 if (value === true) return <span>Oui</span>;
 if (value === false) return <span>Non</span>;
 if (typeof value === "string" && value.trim()) return <span>{value.trim()}</span>;
 return <span className="italic text-muted-foreground">À confirmer</span>;
}

export default function AccordDeGarde({ garde, role = "proprio", onClose }: AccordDeGardeProps) {
 const p = garde.proprio.prenom;
 const g = garde.gardien.prenom;
 const scrollRef = useRef<HTMLDivElement>(null);
 const [hasScrolled, setHasScrolled] = useState(false);
 const [isLoading, setIsLoading] = useState(false);
  const [alreadySigned, setAlreadySigned] = useState<{ accepted_at: string } | null>(null);
  const [alreadyDeclined, setAlreadyDeclined] = useState<{ declined_at: string | null } | null>(null);
  const [declineConfirm, setDeclineConfirm] = useState(false);
  const [declining, setDeclining] = useState(false);
  const { user } = useAuth();

  // Vérifie si l'utilisateur a déjà signé ou explicitement refusé ce commodat
  useEffect(() => {
  if (!user) return;
  const check = async () => {
  const { data } = await supabase
 .from("garde_accords")
 .select("accepted, accepted_at, declined, declined_at")
 .eq("garde_id", garde.gardeId)
 .eq("user_id", user.id)
 .maybeSingle();
  if (data?.accepted && data?.accepted_at) {
  setAlreadySigned({ accepted_at: data.accepted_at });
  } else if (data?.declined) {
  setAlreadyDeclined({ declined_at: data.declined_at ?? null });
  }
  };
  check();
  }, [user, garde.gardeId]);

 // Analytics : ouverture de la modale (émis une fois par montage).
 useEffect(() => {
   trackEvent("accord_dialog_opened", {
     metadata: { sit_id: garde.gardeId, role },
   });
   // eslint-disable-next-line react-hooks/exhaustive-deps
 }, []);

 const handleScroll = () => {
 const el = scrollRef.current;
 if (!el) return;
 if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) {
 setHasScrolled(true);
 }
 };

 const generateHash = async (data: AccordDeGardeData) => {
 const encoder = new TextEncoder();
 const content = JSON.stringify(data);
 const buffer = await crypto.subtle.digest("SHA-256", encoder.encode(content));
 return Array.from(new Uint8Array(buffer))
.map((b) => b.toString(16).padStart(2, "0"))
.join("");
 };

 const handleAccept = async () => {
 if (!user) return;
 setIsLoading(true);
 try {
 const hash = await generateHash(garde);

 if (role === "gardien") {
 // Fetch IP
 let ipAddress: string | null = null;
 try {
 const ipRes = await fetch("https://api.ipify.org?format=json");
 const ipData = await ipRes.json();
 ipAddress = ipData.ip || null;
 } catch {
 // IP fetch failed, proceed without
 }

  trackEvent("accord_signed_gardien", {
  metadata: { sit_id: garde.gardeId, garde_id: garde.gardeId },
  });
  // Passage par la fonction sécurisée : elle pose le rôle et efface un
  // éventuel refus antérieur (changement d'avis possible).
  const { error } = await supabase.rpc("accept_garde_accord", {
  p_garde_id: garde.gardeId,
  p_document_hash: hash,
  p_document_content: garde as any,
  p_ip_address: (ipAddress) as never,
  });
  if (error) throw error;
  toast("Accord signé, merci !");
  setAlreadySigned({ accepted_at: new Date().toISOString() });
  onClose?.();
  } else {
  // Proprio flow (fonction sécurisée)
  trackEvent("accord_signed_owner", {
  metadata: { sit_id: garde.gardeId, garde_id: garde.gardeId },
  });
  const { error } = await supabase.rpc("accept_garde_accord", {
  p_garde_id: garde.gardeId,
  p_document_hash: hash,
  p_document_content: garde as any,
  p_ip_address: null as never,
  });
  if (error) throw error;
  // Aucun PDF n'est envoyé : la signature prévient le gardien
  // (notify-accord-signed, notification et email) et l'accord reste
  // consultable sur la page de la garde.
  toast("Accord signé. Votre gardien est prévenu et peut le signer à son tour.");
  onClose?.();
  }
  } catch (err: any) {
  console.error("[AccordDeGarde] accept failed", err);
  toast.error(err?.message || "Une erreur est survenue, réessayez dans un instant.");
  } finally {
  setIsLoading(false);
  }
  };

  // Refus explicite et tracé : enregistré en base, visible de l'autre partie.
  const handleDecline = async () => {
  if (!user) return;
  setDeclining(true);
  trackEvent("accord_declined", {
  metadata: { sit_id: garde.gardeId, garde_id: garde.gardeId, role },
  });
  try {
  const { error } = await supabase.rpc("decline_garde_accord" as any, {
  p_garde_id: garde.gardeId,
  });
  if (error) throw error;
  setAlreadyDeclined({ declined_at: new Date().toISOString() });
  setDeclineConfirm(false);
  toast("Votre choix est enregistré. Vous pourrez changer d'avis à tout moment.");
  onClose?.();
  } catch (err: any) {
  console.error("[AccordDeGarde] decline failed", err);
  toast.error(err?.message || "Une erreur est survenue, réessayez dans un instant.");
  } finally {
  setDeclining(false);
  }
  };

  // Si déjà signé, écran de confirmation (propriétaire et gardien)
  if (alreadySigned) {
  return (
  <div className="max-w-2xl mx-auto bg-card border rounded-xl shadow-sm p-6 text-center space-y-3">
  <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
  <p className="font-semibold text-lg">Vous avez signé cet accord de garde</p>
  <p className="text-sm text-muted-foreground">
  Signé le{" "}
  {alreadySigned.accepted_at
  ? format(new Date(alreadySigned.accepted_at), "d MMMM yyyy 'à' HH:mm", { locale: fr })
  : ""}
  </p>
  {onClose && (
  <button
  onClick={onClose}
  className="text-sm text-muted-foreground hover:text-foreground transition-colors mt-2"
  >
  Fermer
  </button>
  )}
  </div>
  );
  }

  // Lot ACC1 : même libellé pour les deux rôles.
 const buttonLabel = "Je signe cet accord";

 return (
 <div className="max-w-2xl mx-auto bg-card border rounded-xl shadow-sm flex flex-col max-h-[90vh] overflow-hidden">
 {/* EN-TÊTE */}
 <div className="shrink-0 px-6 py-4 border-b flex items-start gap-4">
 <div className="min-w-0">
  <p className="font-semibold text-lg">Notre accord de garde</p>
  <p className="text-sm text-muted-foreground">
  Garde du {garde.dateDebut} au {garde.dateFin} · {garde.adresse}
  </p>
 </div>
 {onClose && (
 <button
 onClick={onClose}
 className="text-xl text-muted-foreground hover:text-foreground transition-colors ml-auto shrink-0"
 >
 ×
 </button>
 )}
 </div>

 {/* CORPS */}
 <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-6 py-5 space-y-8">
 {/* Intro */}
 {/* Lot ACC1 (21/11/2026) : gratuité et caractère facultatif dits d'emblée. */}
 <div className="flex items-start gap-2.5 rounded-xl bg-pastel-sage px-3.5 py-3" data-testid="accord-free-note">
 <CheckCircle2 className="h-5 w-5 shrink-0 mt-px text-pastel-sage-ink" aria-hidden="true" />
 <p className="text-sm text-pastel-sage-ink">
 <strong>Guardiens est gratuit.</strong> Cet accord est facultatif : il met par écrit ce que {p} et {g} ont convenu ensemble, et sert de référence commune si une question se pose.
 </p>
 </div>

 {/* Animaux */}
 <div>
 <p className="font-semibold text-sm mb-2">Les animaux concernés</p>
 {garde.animaux.map((a, i) => (
 <p key={i} className="text-sm">
 {a.prenom}
 {a.espece ? ` · ${a.espece}` : ""}
 {a.race ? ` · ${a.race}` : ""}
 {a.age ? ` · ${a.age}` : ""}
 </p>
 ))}
 <p className="text-xs text-muted-foreground mt-1">
 La fiche complète de chaque animal se trouve dans le guide de la maison.
 </p>
 </div>

 {/* Gardien prend en charge */}
 <div>
 <p className="font-semibold text-sm mb-2">Ce que {g} prend en charge</p>
 <ul className="space-y-1">
 <li className="text-sm pl-3 border-l-2 border-primary/30">Prendre soin des animaux selon les habitudes décrites dans le guide de la maison, du premier au dernier jour.</li>
 <li className="text-sm pl-3 border-l-2 border-primary/30">Donner des nouvelles régulièrement, une photo ou un message court suffit.</li>
 <li className="text-sm pl-3 border-l-2 border-primary/30">Prévenir {p} sans attendre en cas d'imprévu, animal, logement, question.</li>
 <li className="text-sm pl-3 border-l-2 border-primary/30">Laisser le logement propre et en bon état au départ.</li>
 <li className="text-sm pl-3 border-l-2 border-primary/30">Ne pas donner accès au logement à une tierce personne sans accord explicite de {p}.</li>
 </ul>
 </div>

 {/* Proprio prend en charge */}
 <div>
 <p className="font-semibold text-sm mb-2">Ce que {p} prend en charge</p>
 <ul className="space-y-1">
 <li className="text-sm pl-3 border-l-2 border-primary/30">Transmettre un guide de la maison clair et complet avant le début de la garde.</li>
 <li className="text-sm pl-3 border-l-2 border-primary/30">Rester joignable. Si {g} a une question urgente, une réponse dans la journée est attendue.</li>
 <li className="text-sm pl-3 border-l-2 border-primary/30">Prévoir la nourriture et les fournitures nécessaires aux animaux.</li>
 </ul>
 </div>

 {/* Règles de vie */}
 <div>
 <p className="font-semibold text-sm mb-2">Règles de vie dans le logement</p>
 <p className="text-xs text-muted-foreground mb-3">
 Ces informations viennent du guide de la maison de {p}. Si un champ est vide, à confirmer directement avec {p} avant la garde.
 </p>
 <div className="flex justify-between border-b py-2 text-sm">
 <span>Animaux dans toutes les pièces</span>
 <BoolDisplay value={garde.reglesVie.animauxPartout} />
 </div>
 <div className="flex justify-between border-b py-2 text-sm">
 <span>Invités</span>
 <BoolDisplay value={garde.reglesVie.invites} />
 </div>
 <div className="flex justify-between border-b py-2 text-sm">
 <span>Tabac</span>
 <BoolDisplay value={garde.reglesVie.tabac} />
 </div>
 {garde.reglesVie.autresPrecisions != null && garde.reglesVie.autresPrecisions.trim() !== "" && (
 <p className="text-sm mt-3 whitespace-pre-line">Autres précisions : {garde.reglesVie.autresPrecisions}</p>
 )}
 </div>

 {/* Animal malade */}
 <div>
 <p className="font-semibold text-sm mb-2">Si un animal ne va pas bien</p>
 <p className="text-sm mb-3">
 Même avec les meilleurs soins, un imprévu peut arriver. Ce qui a été convenu ici évite d'avoir à improviser au mauvais moment.
 </p>
 <div className="bg-muted rounded-lg p-4 text-sm space-y-1">
 {garde.proprio.telephone?.trim() ? (
 <p>Joindre {p} en premier : {garde.proprio.telephone.trim()}</p>
 ) : (
 <p>Joindre {p} en premier, par la messagerie Guardiens.</p>
 )}
 {joinFilled([garde.urgences?.vetNom, garde.urgences?.vetTel, garde.urgences?.vetAdresse]) ? (
 <p>Vétérinaire habituel : {joinFilled([garde.urgences?.vetNom, garde.urgences?.vetTel, garde.urgences?.vetAdresse])}</p>
 ) : (
 <p className="italic text-muted-foreground">Le vétérinaire habituel se renseigne dans le guide de la maison.</p>
 )}
 {garde.urgences?.urgences24h?.trim() && (
 <p>Urgences 24h/24 : {garde.urgences.urgences24h.trim()}</p>
 )}
 {joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone]) && (
 <p>Contact d'urgence : {joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone])}</p>
 )}
 </div>
 {garde.montantVetMax != null && garde.montantVetMax > 0 ? (
 <div className="mt-3 rounded-xl border border-border bg-pastel-honey px-3.5 py-3 space-y-1.5" data-testid="accord-frais-avances">
 <p className="text-xs font-semibold uppercase tracking-wide text-pastel-honey-ink">Frais avancés, remboursés sur facture</p>
 <p className="text-sm">
 Pour un soin urgent, {g} peut avancer jusqu'à {garde.montantVetMax} € sans attendre. {p} les rembourse sur présentation de la facture.
 </p>
 <p className="text-sm text-muted-foreground">
 Au-delà, {g} joint {p} avant d'agir. Si {p} reste injoignable et que l'animal en a besoin, {g} agit dans son intérêt et garde les justificatifs.
 </p>
 </div>
 ) : (
 <p className="text-sm mt-3">
 Le montant de soins que {g} peut engager sans attendre se convient entre {p} et {g} avant la garde, par la messagerie. Si l'état de l'animal l'exige et que {p} reste injoignable, {g} agit dans l'intérêt de l'animal et conserve tous les justificatifs, remboursés par {p} sur présentation de la facture.
 </p>
 )}
 </div>

 {/* Logement */}
 <div>
 <p className="font-semibold text-sm mb-2">Si quelque chose se passe dans le logement</p>
 <p className="text-sm">
 La première chose à faire est de prévenir {p}. {g} ne contacte aucun artisan sans accord préalable, sauf urgence manifeste, fuite d'eau active ou panne de chauffage en hiver.
 </p>
 {garde.montantLogementMax != null && (
 <p className="text-sm mt-2">
 Dans ce cas, {g} peut avancer jusqu'à {garde.montantLogementMax} €, remboursés par {p} sur facture.
 </p>
 )}
 {joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone]) && (
 <p className="text-sm mt-2">
 Personne de confiance : {joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone])}
 </p>
 )}
 </div>

  {/* Nature de la garde */}
  <div>
  <p className="font-semibold text-sm mb-2">Ce que ce document est vraiment</p>
  <p className="text-sm">
  Cette garde est réalisée dans un esprit d'échange et de confiance mutuelle : {p} prête son logement à {g}, sans loyer, pour des dates précises, et {g} s'engage à le restituer à la date prévue. Ce n'est ni un contrat de travail, ni un bail d'habitation : {g} ne reçoit aucune rémunération et ne devient jamais locataire.
  </p>
  <p className="text-sm mt-3">
  Guardiens génère cet accord à chaque garde confirmée pour que tout soit clair dès le départ : qui fait quoi, jusqu'à quand, et avec quelles limites. Des dates écrites et signées par les deux parties évitent bien des malentendus, et servent de référence commune en cas de question.
  </p>
  <p className="text-sm mt-3">
  Le détail juridique de cet accord (il s'agit d'un commodat au sens du code civil) est expliqué dans notre FAQ, pour celles et ceux qui veulent en savoir plus.
  </p>
  </div>

 {/* Assurance */}
 <div>
 <p className="font-semibold text-sm mb-2">L'assurance</p>
 {/* Lot ACC2 (29/11/2026) : démarches d'assurance de la fiche Service Public F21509. */}
 <p className="text-sm" data-testid="accord-assurance-proprio">
 Avant la garde, {p} prévient son assureur habitation de la présence de {g} et des dates de la garde, et vérifie que son contrat comprend une clause de villégiature. Si {p} est locataire du logement, {p} obtient aussi l'accord écrit de son bailleur.
 </p>
 <p className="text-sm mt-3" data-testid="accord-assurance-gardien">
 {g} vérifie avant la garde que sa responsabilité civile est active : c'est elle qui répond des dommages causés par {g} au logement ou à d'autres personnes. Elle figure dans la plupart des contrats d'assurance habitation, et l'assureur en fournit une attestation sur demande. Sans responsabilité civile, {g} en souscrit une avant le départ.
 </p>
 <p className="text-sm mt-3" data-testid="accord-assurance-deja">
 Ces garanties figurent déjà dans la plupart des contrats d'assurance habitation : un message à son assureur suffit pour les confirmer, chacun de son côté.
 </p>
 {/* Lot ASSUR1 / ACC3 (21/12/2026) : article 1243 du code civil (propriétaire de l'animal ou personne qui s'en sert), franchise, objets de valeur. */}
 <p className="text-sm mt-3" data-testid="accord-assurance-animal">
 Si un animal causait un dommage à une tierce personne pendant la garde, la responsabilité revient au propriétaire de l'animal ou à la personne qui s'en sert pendant la garde (article 1243 du code civil). Selon les circonstances, l'assurance de {p} et celle de {g} peuvent intervenir : un point à vérifier avec son assureur avant de partir.
 </p>
 <p className="text-sm mt-3" data-testid="accord-assurance-franchise">
 Si une franchise s'applique après un sinistre, {p} et {g} décident ensemble de sa répartition. Le plus simple est de l'écrire dans la messagerie avant la garde.
 </p>
 <p className="text-sm mt-3" data-testid="accord-assurance-valeurs">
 Les objets de valeur et les papiers importants se rangent dans un endroit fermé avant l'arrivée de {g}.
 </p>
 <p className="text-sm mt-3">
 Si {g} se blessait dans le logement, chaque partie reste couverte par sa propre assurance. On recommande à {g} de vérifier sa couverture accidents personnelle avant la garde.
 </p>
  <p className="italic text-xs text-muted-foreground mt-2">
  Cet accord ne remplace pas vos assurances respectives.
  </p>
 </div>

 {/* Contacts */}
 <div>
 <p className="font-semibold text-sm mb-2">Contacts pendant la garde</p>
 <div className="bg-muted rounded-lg p-4 text-sm space-y-1">
 <p>
 {joinFilled([
 p,
 garde.proprio.telephone?.trim() || "par la messagerie Guardiens",
 garde.proprio.plagesDisponibilite ? `disponible ${garde.proprio.plagesDisponibilite}` : null,
 ])}
 </p>
 {joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone]) && (
 <p>{joinFilled([garde.voisinConfiance?.prenom, garde.voisinConfiance?.telephone])}</p>
 )}
 {joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone]) && (
 <p>Contact d'urgence : {joinFilled([garde.contactUrgence?.nom, garde.contactUrgence?.telephone])}</p>
 )}
 <p>Urgences : 15 (SAMU) · 17 (Police) · 18 (Pompiers)</p>
 </div>
 </div>

 <hr className="border-border my-2" />
  <p className="text-center text-xs text-muted-foreground">
  Accord de garde généré par Guardiens, en attente de signature des deux parties.
  </p>
  <a
  href="/faq#qu-est-ce-que-notre-accord-de-garde"
  target="_blank"
  rel="noopener noreferrer"
  className="text-xs text-primary text-center block mt-1"
  >
  En savoir plus sur l'accord de garde →
  </a>
 </div>

 {/* PIED */}
 <div className="shrink-0 border-t px-6 py-4">
  <p className="text-center text-sm text-muted-foreground mb-3">
  J'ai lu cet accord et il correspond à ce que nous avons prévu ensemble.
  </p>
  <button
  disabled={!hasScrolled || isLoading}
  onClick={hasScrolled && !isLoading ? handleAccept : undefined}
  className={`w-full py-2 rounded-md text-sm font-medium ${
  hasScrolled
  ? "bg-primary text-primary-foreground cursor-pointer"
  : "bg-muted text-muted-foreground opacity-50 cursor-not-allowed"
  }`}
  >
  {isLoading ? (
  <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
  ) : (
  buttonLabel
  )}
  </button>
  {alreadyDeclined ? (
  <p className="mt-3 text-center text-xs text-muted-foreground">
  Vous avez choisi de ne pas signer cet accord{alreadyDeclined.declined_at ? ` le ${format(new Date(alreadyDeclined.declined_at), "d MMMM yyyy", { locale: fr })}` : ""}. Ce choix est visible de l'autre partie. Vous pouvez changer d'avis en le signant ci-dessus.
  </p>
  ) : !declineConfirm ? (
  <>
  {/* Lot ACC1 : « Plus tard » referme sans rien enregistrer ; le refus tracé reste possible. */}
  {onClose && (
  <button
  onClick={onClose}
  className="w-full mt-2 min-h-11 text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
  >
  Plus tard
  </button>
  )}
  <p className="text-center text-xs text-muted-foreground mt-1">
  L'accord reste sur la page de la garde, à signer quand vous voulez.
  </p>
  <button
  onClick={() => setDeclineConfirm(true)}
  className="w-full mt-1 min-h-11 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors py-1"
  >
  Décliner l'accord
  </button>
  </>
  ) : (
  <div className="mt-3 rounded-lg border border-border bg-muted/40 p-3 space-y-2">
  <p className="text-sm text-center font-medium">Vous choisissez de ne pas signer cet accord ?</p>
  <p className="text-xs text-muted-foreground text-center">
  Votre choix sera visible de l'autre partie. Vous pourrez changer d'avis à tout moment en revenant ici.
  </p>
  <div className="flex flex-col sm:flex-row gap-2">
  <button
  onClick={() => setDeclineConfirm(false)}
  className="flex-1 py-2 rounded-md border border-border bg-card text-sm hover:bg-muted transition-colors"
  >
  Revenir à la lecture
  </button>
  <button
  onClick={handleDecline}
  disabled={declining}
  className="flex-1 py-2 rounded-md bg-muted text-sm font-medium hover:bg-muted/70 transition-colors disabled:opacity-50"
  >
  {declining ? "Enregistrement..." : "Oui, je ne le signe pas"}
  </button>
  </div>
  </div>
  )}
  </div>
 </div>
 );
}

// --- Mock data & preview export ---

const mockGarde: AccordDeGardeData = {
 gardeId: "mock-123",
 dateDebut: "14 mai 2026",
 dateFin: "21 mai 2026",
 adresse: "12 rue de la République, Lyon 69001",
 proprio: {
 prenom: "Claire",
 telephone: "06 12 34 56 78",
 plagesDisponibilite: "9h-20h",
 },
 gardien: { prenom: "Julien" },
 animaux: [
 { prenom: "Milo", espece: "Chien", race: "Berger Australien", age: "3 ans" },
 { prenom: "Luna", espece: "Chat", race: "Bengal" },
 ],
 reglesVie: {
 animauxPartout: true,
 invites: false,
 tabac: null,
 autresPrecisions: "Merci de sortir Milo deux fois par jour minimum.",
 },
 voisinConfiance: { prenom: "Sophie", telephone: "06 98 76 54 32" },
 urgences: {
 vetNom: "Dr. Martin",
 vetTel: "04 78 12 34 56",
 vetAdresse: "8 rue Garibaldi, Lyon 69006",
 urgences24h: "04 78 59 00 00",
 },
 montantVetMax: 150,
 montantLogementMax: 100,
 estLongueDuree: false,
 contributionCharges: null,
};

export function AccordDeGardePreview() {
 return (
   <>
     <Head><meta name="robots" content="noindex,nofollow" /></Head>
     <AccordDeGarde garde={mockGarde} onClose={() => { if (import.meta.env.DEV) console.log("[AccordDeGardePreview] Fermé"); }} />
   </>
 );
}
