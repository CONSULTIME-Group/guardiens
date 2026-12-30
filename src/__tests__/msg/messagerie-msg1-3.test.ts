// Lots MSG1, MSG2 et MSG3 (17/12/2026, audit claude/lots/audit-messagerie-16-decembre-2026.md).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  AUTO_ARCHIVE_DAYS,
  isConversationArchived,
  isMessagesFullHeight,
  scrollThreadToEnd,
} from "@/lib/messagesInbox";

const src = (p: string) => readFileSync(resolve(__dirname, "../../../", p), "utf8");
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2026-12-17T06:00:00Z");
const ago = (days: number) => new Date(NOW - days * DAY).toISOString();

describe("MSG1 : la messagerie tient dans l'écran", () => {
  it("reconnaît les pages de la messagerie", () => {
    expect(isMessagesFullHeight("/messages")).toBe(true);
    expect(isMessagesFullHeight("/messages/19784582-a90d-4a29-8fe6-95df5430d98c")).toBe(true);
    expect(isMessagesFullHeight("/messagerie-aide")).toBe(false);
    expect(isMessagesFullHeight("/dashboard")).toBe(false);
  });

  it("ne fait défiler que le fil", () => {
    const calls: unknown[] = [];
    const el = { scrollHeight: 2400, scrollTo: (o: unknown) => calls.push(o) } as unknown as HTMLElement;
    scrollThreadToEnd(el, "smooth");
    expect(calls).toEqual([{ top: 2400, behavior: "smooth" }]);
    expect(() => scrollThreadToEnd(null)).not.toThrow();
  });

  it("Messages n'utilise plus scrollIntoView, la coquille retire sa marge basse, le fil d'Ariane se retire", () => {
    expect(src("src/pages/Messages.tsx")).not.toMatch(/\.scrollIntoView\(/);
    expect(src("src/components/layout/AppLayout.tsx")).toMatch(/fullHeight \? "md:pb-0" : "md:pb-24"/);
    expect(src("src/components/layout/Breadcrumbs.tsx")).toMatch(/MESSAGES_FULL_HEIGHT_RE\]/);
  });
});

describe("MSG2 : un envoi à la fois", () => {
  it("l'envoi d'un message est verrouillé, Entrée aussi", () => {
    const messages = src("src/pages/Messages.tsx");
    expect(messages).toMatch(/if \(sendingRef\.current\) return false;/);
    expect(src("src/components/messages/MessageComposer.tsx")).toMatch(/if \(sending\) \{ e\.preventDefault\(\); return; \}/);
  });

  it("le déclin ne change qu'une candidature ouverte et ne renvoie rien la seconde fois", () => {
    const decline = src("src/lib/applicationDecline.ts");
    expect(decline).toMatch(/\.in\("status", \[\.\.\.OPEN_APPLICATION_STATUSES\]/);
    expect(decline).toMatch(/if \(!updated \|\| updated\.length === 0\) return false;/);
    const list = src("src/components/sits/ApplicationsList.tsx");
    expect(list).toMatch(/disabled=\{declining\}/);
    expect(list).toMatch(/if \(declining\) return;/);
    expect(list).not.toMatch(/Confirmer le déclin/);
  });
});

describe("MSG3 : un non lu reste dans la liste", () => {
  const base = { userId: "u1", archivedBy: [] as string[], sitStatus: "completed", unreadCount: 0 };

  it("garde terminée avec un message non lu : visible", () => {
    expect(isConversationArchived({ ...base, unreadCount: 1, lastActivityAt: ago(90) }, NOW)).toBe(false);
  });

  it("archivée à la main puis un nouveau message : visible", () => {
    expect(isConversationArchived({ ...base, archivedBy: ["u1"], unreadCount: 2, lastActivityAt: ago(1) }, NOW)).toBe(false);
  });

  it("garde terminée ou annulée, dernier message récent : visible", () => {
    expect(isConversationArchived({ ...base, lastActivityAt: ago(3) }, NOW)).toBe(false);
    expect(isConversationArchived({ ...base, sitStatus: "cancelled", lastActivityAt: ago(AUTO_ARCHIVE_DAYS - 1) }, NOW)).toBe(false);
  });

  it("garde terminée depuis plus de 30 jours sans message : archivée", () => {
    expect(isConversationArchived({ ...base, lastActivityAt: ago(AUTO_ARCHIVE_DAYS + 1) }, NOW)).toBe(true);
  });

  it("garde en cours : jamais archivée d'office ; archivée à la main et lue : archivée", () => {
    expect(isConversationArchived({ ...base, sitStatus: "in_progress", lastActivityAt: ago(200) }, NOW)).toBe(false);
    expect(isConversationArchived({ ...base, sitStatus: null, archivedBy: ["u1"], lastActivityAt: ago(1) }, NOW)).toBe(true);
  });

  it("Messages passe par la règle commune", () => {
    expect(src("src/pages/Messages.tsx")).toMatch(/isConversationArchived\(\{/);
  });
});
