import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  reviewReminderDue, REVIEW_REMINDER_DAYS, noteFromQuery, REVIEW_COMMENT_MIN,
  reviewStateLine, withReviewNote, rememberReviewNote, takeReviewNote, REVIEW_NOTE_KEY,
} from "@/lib/reviewEligibility";

const read = (p: string) => readFileSync(p, "utf8");
const now = new Date("2026-12-16T10:00:00Z");
const ended = (daysAgo: number, extra: Record<string, unknown> = {}) => {
  const d = new Date(now.getTime() - daysAgo * 86_400_000);
  return { status: "completed", end_date: d.toISOString().slice(0, 10), cancelled_at: null, ...extra } as any;
};

describe("FIN2 : rappel d'avis dans l'espace jusqu'à 90 jours", () => {
  it("garde le rappel au-delà de 14 jours", () => {
    expect(REVIEW_REMINDER_DAYS).toBe(90);
    expect(reviewReminderDue(ended(20), now)).toBe(true);
    expect(reviewReminderDue(ended(89), now)).toBe(true);
  });
  it("le retire après 90 jours et pour une garde annulée", () => {
    expect(reviewReminderDue(ended(95), now)).toBe(false);
    expect(reviewReminderDue(ended(5, { cancelled_at: "2026-12-10" }), now)).toBe(false);
    expect(reviewReminderDue(ended(5, { status: "cancelled" }), now)).toBe(false);
  });
  it("les deux tableaux de bord passent par reviewReminderDue", () => {
    expect(read("src/hooks/useOwnerDashboardData.ts")).toMatch(/reviewReminderDue\(/);
    expect(read("src/hooks/useSitterDashboardData.ts")).toMatch(/reviewReminderDue\(/);
  });
});

describe("FIN2 : email de rappel juste", () => {
  const tpl = read("supabase/functions/_shared/transactional-email-templates/review-reminder.tsx");
  it("ne dit plus que la fenêtre se ferme à 30 jours", () => {
    expect(tpl).not.toMatch(/30 jours/);
    expect(tpl).not.toMatch(/se ferme/);
  });
  it("dit la règle de publication réelle (14 jours)", () => {
    // Lot REL6 : la phrase vit dans les textes partagés, appelée par le gabarit.
    expect(read("supabase/functions/_shared/rel6-copy.ts")).toMatch(/14 jours après le vôtre/);
    expect(tpl).toContain("reviewAfter(revieweeName)");
  });
  it("FIN3 : cinq étoiles cliquables avec ?note=N", () => {
    expect(tpl).toMatch(/note=\$\{n\}/);
    expect(tpl).toMatch(/\[1, 2, 3, 4, 5\]\.map/);
  });
  it("aucun tiret cadratin ni demi-cadratin", () => {
    expect(tpl).not.toMatch(/[—–]/);
  });
});

describe("FIN3 : note venue de l'email", () => {
  beforeEach(() => sessionStorage.clear());
  it("noteFromQuery n'accepte que 1 à 5", () => {
    expect(noteFromQuery("4")).toBe(4);
    expect(noteFromQuery("0")).toBe(0);
    expect(noteFromQuery("6")).toBe(0);
    expect(noteFromQuery("4abc")).toBe(0);
    expect(noteFromQuery(null)).toBe(0);
  });
  it("withReviewNote n'ajoute la note qu'à /review/", () => {
    expect(withReviewNote("/review/abc", 5)).toBe("/review/abc?note=5");
    expect(withReviewNote("/review/abc?x=1", 3)).toBe("/review/abc?x=1&note=3");
    expect(withReviewNote("/messages", 5)).toBe("/messages");
    expect(withReviewNote("/review/abc", 0)).toBe("/review/abc");
  });
  it("la note survit au lien de session 30 minutes, une fois", () => {
    rememberReviewNote(4, 1_000);
    expect(takeReviewNote(2_000)).toBe(4);
    expect(takeReviewNote(3_000)).toBe(0);
    rememberReviewNote(4, 1_000);
    expect(takeReviewNote(1_000 + 31 * 60_000)).toBe(0);
    expect(sessionStorage.getItem(REVIEW_NOTE_KEY)).toBeNull();
  });
  it("EmailDeepLink fait suivre la note", () => {
    const src = read("src/pages/EmailDeepLink.tsx");
    expect(src).toMatch(/withReviewNote\(/);
    expect(src).toMatch(/rememberReviewNote\(/);
  });
});

describe("FIN3 et FIN5 : formulaire allégé, avis déjà envoyé", () => {
  const page = read("src/pages/LeaveReview.tsx");
  it("un mot de 20 signes suffit", () => {
    expect(REVIEW_COMMENT_MIN).toBe(20);
    expect(page).toMatch(/REVIEW_COMMENT_MIN/);
    expect(page).not.toMatch(/>= 50/);
  });
  it("critères, écussons et règles sont repliés", () => {
    expect(page).toMatch(/data-testid="review-criteria"/);
    expect(page).toMatch(/data-testid="review-badges"/);
    expect(page).toMatch(/data-testid="review-legal"/);
  });
  it("Oui et Non sans icônes de pouce", () => {
    expect(page).not.toMatch(/Thumbs(Up|Down)/);
  });
  it("la page d'après montre l'avis, son état, l'avis de l'autre et la suite", () => {
    expect(page).toMatch(/data-testid="review-mine"/);
    expect(page).toMatch(/data-testid="review-state"/);
    expect(page).toMatch(/data-testid="review-theirs"/);
    expect(page).toMatch(/<NextDatesSheet/);
  });
  it("la fenêtre de remerciement est rendue dans les deux branches", () => {
    expect(page.match(/\{thanksDialog\}/g)?.length).toBe(2);
  });
  it("reviewStateLine dit l'état sans négation", () => {
    expect(reviewStateLine({ published: true, moderation_hidden_at: null, created_at: "2026-12-01" } as any, "Emma")).toBe("Publié sur Guardiens.");
    expect(reviewStateLine({ published: false, moderation_hidden_at: "2026-12-02", created_at: "2026-12-01" } as any, "Emma")).toMatch(/relecture/);
    const pending = reviewStateLine({ published: false, moderation_hidden_at: null, created_at: "2026-12-01T10:00:00Z" } as any, "Emma");
    expect(pending).toMatch(/Emma/);
    expect(pending).toMatch(/15 décembre/);
    for (const l of [pending]) expect(l).not.toMatch(/\bne\b|\bpas\b|[—–]/);
  });
});

describe("FIN2b : recette en ligne", () => {
  const page = read("src/pages/LeaveReview.tsx");
  it("formulaire en plein écran au téléphone, titre d'onglet", () => {
    expect(page).toMatch(/useHideBottomNav\(!alreadyReviewed\)/);
    expect(page).toMatch(/Laisser un avis \| Guardiens/);
    expect(page).toMatch(/Votre avis \| Guardiens/);
  });
  it("aucun « ce gardien » ni « ou non » : prénom de l'autre membre", () => {
    expect(page).not.toMatch(/ce gardien|ou non\./);
    expect(page).toMatch(/Recommanderiez-vous \$\{who\}/);
  });
});

describe("FIN2b : bouton toujours actif", () => {
  const page = read("src/pages/LeaveReview.tsx");
  it("le bouton n'est désactivé que pendant l'envoi et amène au premier manque", () => {
    expect(page).toMatch(/disabled=\{submitting\} \{\.\.\.pinceauProps\("Envoyer mon avis"\)\}/);
    expect(page).toMatch(/review_submit_blocked/);
    expect(page).toMatch(/data-testid="review-missing"/);
    for (const id of ["review-field-note", "review-field-recommend", "review-field-comment"]) expect(page).toContain(`id="${id}"`);
  });
});
