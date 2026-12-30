/** Lot MSG6 : la suite à donner dans une conversation de garde, sans intelligence artificielle. */
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

const events: Array<[string, any]> = [];
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o: any = {}) => { events.push([t, o.metadata]); return Promise.resolve(); } }));

const voice = { status: "idle", error: null as string | null, supported: false, start: vi.fn(), stop: vi.fn(), toggle: vi.fn() };
let say: (t: string) => void = () => {};
vi.mock("@/hooks/useAlmaVoiceInput", () => ({ useAlmaVoiceInput: (cb: (t: string) => void) => { say = cb; return voice; } }));

import NextStep from "@/components/messages/NextStep";
import * as N from "@/lib/messages/nextStep";
import { deadlines, nextStep, questionsFrom, stepLabel, usualQuestions, type NextStepInput } from "@/lib/messages/nextStep";
import { appStatusBadge } from "@/lib/messageStatus";

const NOW = new Date("2026-12-30T18:00:00+01:00");
const m = (who: string, at: string, content = "Bonjour", is_system = false) => ({ sender_id: who, content, is_system, created_at: at });
const OLD = "2026-12-26T10:00:00Z", FRESH = "2026-12-29T18:00:00Z";
const base: NextStepInput = { loaded: true, partial: false, userId: "me", isOwner: true, firstName: "Nadia", sit: { id: "s", status: "published", startDate: "2027-02-13" }, applicationStatus: "pending", messages: [m("ot", FRESH)], now: NOW };
// Les espaces insécables du texte se lisent ici comme des espaces.
const plain = <A extends unknown[]>(f: (...a: A) => string) => (...a: A) => f(...a).replace(/\u00A0/g, " ");
const composeReply = plain(N.composeReply), composeQuestions = plain(N.composeQuestions), composeThinking = plain(N.composeThinking), composeNudge = plain(N.composeNudge);
beforeEach(() => { events.length = 0; });

describe("quand la ligne paraît", () => {
  it("première réponse, tout de suite", () => expect(nextStep(base)).toBe("reply"));
  it("échange arrêté depuis trois jours, côté propriétaire", () => {
    expect(nextStep({ ...base, messages: [m("ot", OLD), m("me", OLD)] })).toBe("resume");
    expect(nextStep({ ...base, messages: [m("ot", OLD), m("me", FRESH)] })).toBeNull();
    expect(nextStep({ ...base, messages: [m("ot", OLD), m("me", OLD), m("ot", FRESH, "Appel", true)] })).toBeNull();
  });
  it("relance du gardien : une seule, après trois jours", () => {
    const g = { ...base, isOwner: false };
    expect(nextStep({ ...g, messages: [m("me", OLD)] })).toBe("nudge");
    expect(nextStep({ ...g, messages: [m("me", FRESH)] })).toBeNull();
    expect(nextStep({ ...g, messages: [m("me", OLD), m("me", OLD)] })).toBeNull();
    expect(nextStep({ ...g, messages: [m("me", OLD), m("ot", OLD)] })).toBeNull();
  });
  it("jamais ailleurs", () => {
    for (const x of [{ loaded: false }, { firstName: null }, { applicationStatus: "accepted" }, { applicationStatus: null }, { messages: [] }, { sit: { ...base.sit, status: "cancelled" } }, { sit: { ...base.sit, startDate: "2026-12-29" } }, { sit: { ...base.sit, id: null } }] as Partial<NextStepInput>[]) expect(nextStep({ ...base, ...x }), JSON.stringify(x)).toBeNull();
    expect(nextStep({ ...base, partial: true })).toBeNull();
  });
});

describe("questions reprises mot pour mot", () => {
  it("vraies questions seulement, trois au plus", () => {
    expect(questionsFrom(["Bonjour, comment allez-vous ? J'ai gardé trois chats. Est-ce qu'ils sortent la nuit ?"])).toEqual(["Est-ce qu'ils sortent la nuit ?"]);
    expect(questionsFrom(["Voir https://ex.fr/a?b=1 merci", null, "Merci !"])).toEqual([]);
    expect(questionsFrom(["Y a-t-il un jardin ? Y a-t-il un train ? Y a-t-il du bois ? Y a-t-il un vélo ?"])).toHaveLength(3);
    expect(questionsFrom([`Est-ce que ${"très ".repeat(60)}loin ?`])[0].length).toBeLessThanOrEqual(164);
  });
  it("repère une question sans point d'interrogation, dans l'ordre et telle quelle", () => {
    expect(questionsFrom(["Bonjour, est-ce que le chat sort la nuit. Je suis libre. Y a-t-il un train ?"])).toEqual(["Bonjour, est-ce que le chat sort la nuit", "Y a-t-il un train ?"]);
    for (const q of ["Avez-vous un jardin", "À quelle heure partez-vous", "Combien de chats avez-vous", "Y a t il du wifi", "Et où êtes-vous exactement", "puis-je venir avec mon chien", "Quelles sont leurs habitudes"]) expect(questionsFrom([q]), q).toEqual([q]);
  });
  it("ne prend pas une phrase ordinaire pour une question", () => {
    for (const t of ["Rendez-vous le 13 à la gare", "Quand je garde une maison, je dors sur place.", "Quelle belle maison !", "Où que ce soit, je m'adapte.", "Comment vous dire ma joie.", "Vous avez un beau chat", "N'hésitez pas à m'appeler.", "Bonjour, comment allez-vous", "Je me demande si vous avez un jardin."]) expect(questionsFrom([t]), t).toEqual([]);
  });
  it("libellés", () => {
    expect(stepLabel("reply", "Nadia", 1)).toBe("Nadia vous a posé une question");
    expect(stepLabel("reply", "Nadia", 2)).toBe("Nadia vous a posé des questions");
    expect(stepLabel("reply", "Nadia", 0)).toBe("Des questions à poser à Nadia ?");
  });
});

describe("messages assemblés", () => {
  const q = usualQuestions("2027-02-13");
  it("la réponse du membre reste la sienne", () => {
    expect(composeReply("Nadia", 1, "Non, la chatière est fermée la nuit", [q[0], q[2]])).toBe("Bonjour Nadia, merci pour votre message.\n\nPour votre question : non, la chatière est fermée la nuit.\n\nJ'ai deux questions : à quelle heure pensez-vous arriver le 13 ? Et aimeriez-vous faire connaissance avant ?");
    expect(composeReply("Nadia", 1, "Mina dort dedans.", [])).toContain("Pour votre question : Mina dort dedans.");
    expect(composeReply("Nadia", 1, "L'hiver, oui", [])).toContain(": l'hiver, oui.");
    expect(composeReply("Nadia", 0, "", [q[1]])).toContain("J'ai une question : serez-vous là");
    expect(composeQuestions("Nadia", q)).toContain("J'ai trois questions : à quelle heure pensez-vous arriver le 13 ? Serez-vous là le soir et la nuit ? Et aimeriez-vous");
    expect(usualQuestions(null)[0]).toBe("Quand pensez-vous arriver ?");
  });
  it("je réfléchis, avec une vraie date", () => {
    const d = deadlines(NOW);
    expect(d.map((x) => x.label)).toEqual(["Demain", "D'ici dimanche 3 janvier", "D'ici une semaine"]);
    expect(composeThinking("Nadia", d[0])).toContain("Je vous donne ma réponse demain, jeudi 31 décembre.");
    expect(composeThinking("Nadia", d[2])).toContain("d'ici mercredi 6 janvier.");
  });
  it("relance", () => {
    expect(composeNudge("Hélène", "2027-02-13", "2027-02-20")).toContain("la garde du 13 au 20 février m'intéresse toujours");
    expect(composeNudge("Hélène", "2027-01-28", "2027-02-01")).toContain("du 28 janvier au 1er février");
    expect(composeNudge("Hélène")).toContain("votre garde m'intéresse toujours");
  });
  it("aucun tiret long, aucun appel à une IA", () => {
    const all = [...deadlines(NOW).map((d) => composeThinking("A", d)), composeNudge("A"), composeReply("A", 2, "oui", q)].join(" ");
    expect(all).not.toMatch(/[\u2013\u2014]/);
    for (const f of ["src/lib/messages/nextStep.ts", "src/components/messages/NextStep.tsx", "src/components/messages/NextStepPanel.tsx"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/functions\.invoke|fetch\(/);
  });
});

describe("parcours", () => {
  const props = { name: "Nadia", asked: ["Est-ce qu'ils sortent la nuit ?"], startDate: "2027-02-13", endDate: "2027-02-20", onCall: vi.fn() };
  it("deux mots, une coche, relire, retoucher, envoyer", async () => {
    const onSend = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    render(<NextStep step="reply" {...props} onSend={onSend} />);
    fireEvent.click(screen.getByRole("button", { name: "Nadia vous a posé une question" }));
    const see = await screen.findByRole("button", { name: "Voir mon message" });
    expect((see as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/Nadia demande/), { target: { value: "Non" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Serez-vous là le soir et la nuit ?" }));
    fireEvent.click(see);
    const box = screen.getByLabelText("Touchez le texte pour le modifier.") as HTMLTextAreaElement;
    expect(box.value).toContain("Pour votre question\u00A0: non.");
    fireEvent.change(box, { target: { value: `${box.value} À bientôt.` } });
    fireEvent.click(screen.getByRole("button", { name: "Changer mes réponses" }));
    fireEvent.click(screen.getByRole("button", { name: "Voir mon message" }));
    expect((screen.getByLabelText("Touchez le texte pour le modifier.") as HTMLTextAreaElement).value).toContain("À bientôt.");
    fireEvent.click(screen.getByRole("button", { name: "Envoyer à Nadia" }));
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(1));
    // Un envoi refusé garde le texte à l'écran.
    await waitFor(() => expect((screen.getByRole("button", { name: "Envoyer à Nadia" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Envoyer à Nadia" }));
    await waitFor(() => expect(screen.queryByTestId("next-step")).toBeNull());
    expect(events.some(([t, d]) => t === "alma_cowrite_used" && d.moment === "reponse_guidee")).toBe(true);
  });
  it("dicter sa réponse : la voix remplit le champ, se relit, et s'arrête avec le panneau", async () => {
    voice.supported = true;
    const { unmount } = render(<NextStep step="reply" {...props} onSend={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Nadia vous a posé une question" }));
    fireEvent.click(await screen.findByRole("button", { name: "Dicter ma réponse" }));
    expect(voice.toggle).toHaveBeenCalled();
    act(() => say("Non"));
    act(() => say("jamais"));
    expect((screen.getByLabelText(/Nadia demande/) as HTMLTextAreaElement).value).toBe("Non jamais");
    unmount();
    expect(voice.stop).toHaveBeenCalled();
    voice.supported = false;
  });
  it("proposer un appel ouvre la fenêtre existante", async () => {
    render(<NextStep step="resume" {...props} asked={[]} onSend={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "La suite avec Nadia" }));
    fireEvent.click(await screen.findByRole("button", { name: /Proposer un appel/ }));
    await waitFor(() => expect(props.onCall).toHaveBeenCalled());
    expect(screen.queryByTestId("next-step-panel")).toBeNull();
  });
});

it("« En discussion » se lit", () => expect(appStatusBadge.discussing.className).toBe("bg-info-soft text-foreground"));
