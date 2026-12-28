// Lot OUT2 (23/12/2026) : textes de l'email member-check-update, une décision ou
// une demande de l'équipe sur un dossier du membre. Module pur, testé à part.

export type MemberCheckKind =
  | 'experience_refused'
  | 'experience_complement'
  | 'identity_missing'
  | 'identity_resend'
  | 'identity_removed'

export interface MemberCheckData {
  kind?: MemberCheckKind
  firstName?: string
  /** Motif ou message de l'équipe. */
  message?: string
  /** identity_missing : « votre pièce d'identité » ou « votre selfie ». */
  missing?: string
}

export interface MemberCheckCopy { subject: string; title: string; body: string; after: string; cta: string; link: string }

const IDENTITY = { cta: 'Ouvrir ma vérification', link: 'https://guardiens.fr/settings?section=security&focus=identity' }
const EXPERIENCE = { cta: 'Ouvrir mes expériences', link: 'https://guardiens.fr/profile' }

export function buildMemberCheckCopy(d: MemberCheckData): MemberCheckCopy {
  switch (d.kind) {
    case 'experience_refused': return {
      subject: "Votre expérience de garde attend une autre preuve", title: 'Votre expérience attend une autre preuve',
      body: "Merci d'avoir partagé une expérience de garde. Après relecture, elle reste hors de votre profil pour la raison suivante :",
      after: 'Vous pouvez en ajouter une nouvelle avec une autre capture à tout moment.', ...EXPERIENCE,
    }
    case 'experience_complement': return {
      subject: 'Une précision sur votre expérience de garde', title: 'Il nous manque une précision',
      body: "Merci d'avoir partagé une expérience de garde. Pour la publier sur votre profil, l'équipe vous demande :",
      after: 'Votre expérience reste enregistrée, vous pouvez la compléter ou répondre à cet email.', ...EXPERIENCE,
    }
    case 'identity_resend': return {
      subject: "Une nouvelle photo de votre pièce d'identité", title: "Une nouvelle photo de votre pièce d'identité",
      body: "Pour terminer votre vérification, envoyez une nouvelle photo de votre pièce d'identité, entière et bien nette. Un filigrane à votre nom est bienvenu.",
      after: 'Le badge est facultatif : votre compte fonctionne en attendant.', ...IDENTITY,
    }
    case 'identity_removed': return {
      subject: "Votre badge d'identité a été retiré", title: "Votre badge d'identité a été retiré",
      body: "Après relecture, l'équipe a retiré le badge « Identité vérifiée » de votre profil pour la raison suivante :",
      after: 'Votre compte reste ouvert et vous pouvez envoyer une nouvelle pièce. Vous pouvez aussi demander un réexamen pendant 6 mois en écrivant à contact@guardiens.fr.', ...IDENTITY,
    }
    default: return {
      subject: "Votre vérification d'identité est presque terminée", title: "Votre vérification d'identité est presque terminée",
      body: `Il manque ${d.missing || "votre pièce d'identité"} pour terminer votre vérification.`,
      after: 'Le badge est facultatif : votre compte fonctionne en attendant.', ...IDENTITY,
    }
  }
}
