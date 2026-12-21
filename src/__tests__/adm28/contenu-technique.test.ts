/** Lot ADM28 (21/12/2026, audit point 4) : les signaux de contenu ne comptent plus comme techniques. */
import { describe, expect, it } from "vitest";
import { splitTechnical } from "@/lib/admin/overviewText";

const s = (type: string) => ({ signal_type: type });

describe("ADM28, contenu et technique séparés", () => {
  it("les signaux éditoriaux vont dans contenu, le reste reste technique", () => {
    const r = splitTechnical([s("content_freeze_expired"), s("content_quality_drift"), s("email_queue_failures"), s("sit_published_zero_reach")]);
    expect(r.content.map((x) => x.signal_type)).toEqual(["content_freeze_expired", "content_quality_drift"]);
    expect(r.technical.map((x) => x.signal_type)).toEqual(["email_queue_failures", "sit_published_zero_reach"]);
  });
  it("une liste sans contenu laisse contenu vide", () => {
    expect(splitTechnical([s("email_queue_failures")]).content).toEqual([]);
  });
});
