import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const save = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "me" } }) }));
vi.mock("@/lib/trustpilotInvite", () => ({ saveInviteAnswer: save }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { NotificationItem } from "@/components/notifications/NotificationItem";
import { TRUSTPILOT_REVIEW_URL } from "@/lib/constants";
import { REVIEW_NOTICE, isAllowedExternalLink, withReviewNotice } from "@/lib/trustpilotLinks";

const OLD = {
  id: "n1", type: "google_review_invite", title: "Votre avis compte", body: "Donnez votre avis sur Google, tout simplement.",
  link: "https://g.page/r/CcG68dHWYoHIEAE/review", read_at: null, created_at: new Date().toISOString(), actor_name: "Alma", actor_avatar_url: null,
};

describe("TRU4 : Trustpilot à la place de Google", () => {
  it("une ancienne invitation s'affiche et s'ouvre sur Trustpilot, le clic est noté", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const onMarkRead = vi.fn();
    render(<NotificationItem notification={OLD} onMarkRead={onMarkRead} onDelete={vi.fn()} />);
    expect(screen.getByText(REVIEW_NOTICE.body)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/google/i);
    const a = screen.getByRole("link", { name: REVIEW_NOTICE.title });
    expect(a.getAttribute("href")).toBe(TRUSTPILOT_REVIEW_URL);
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    fireEvent.click(a);
    expect(open).toHaveBeenCalledWith(TRUSTPILOT_REVIEW_URL, "_blank", "noopener,noreferrer");
    expect(save).toHaveBeenCalledWith("me", "review", false);
    expect(onMarkRead).toHaveBeenCalledWith("n1");
  });

  it("les autres notifications ne changent pas, aucun autre lien externe n'est admis", () => {
    const other = { ...OLD, type: "new_message" };
    expect(withReviewNotice(other)).toBe(other);
    expect(isAllowedExternalLink(TRUSTPILOT_REVIEW_URL)).toBe(true);
    for (const l of [OLD.link, "https://exemple.com/avis", "/dashboard", null]) expect(isAllowedExternalLink(l)).toBe(false);
  });

  it("la cloche aussi, et plus aucun lien d'avis Google dans le site", () => {
    const bell = readFileSync("src/components/layout/NotificationBell.tsx", "utf8");
    expect(bell).toContain("notifications.map(withReviewNotice)");
    expect(bell).toContain('openTrustpilotReview("notification_bell", user?.id)');
    const left = execSync("grep -rlE 'g\\.page/r/|openGoogleReview|AlmaGoogleReview' src --include=*.ts --include=*.tsx --exclude-dir=__tests__ || true").toString().trim();
    expect(left).toBe("");
    expect(REVIEW_NOTICE.body).not.toMatch(/[–—]/);
  });
});
