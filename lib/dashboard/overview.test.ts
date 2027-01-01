import { describe, expect, it } from "vitest";

import {
  formatShortDate,
  noteSnippet,
  relativeTime,
} from "@/lib/dashboard/overview";

describe("noteSnippet", () => {
  it("strips tags, decodes basic entities, collapses whitespace", () => {
    expect(noteSnippet("<p>Alpha&nbsp;&amp; beta</p>\n<p>gamma</p>")).toBe("Alpha & beta gamma");
  });

  it("truncates long text with an ellipsis within maxLength", () => {
    const out = noteSnippet(`<p>${"word ".repeat(60)}</p>`, 40);

    expect(out.length).toBeLessThanOrEqual(40);
    expect(out.endsWith("…")).toBe(true);
  });

  it("returns empty string for empty/whitespace-only bodies", () => {
    expect(noteSnippet("<p> </p>")).toBe("");
  });

  it("does not double-decode a literal escaped entity", () => {
    expect(noteSnippet("<p>&amp;lt;tag&amp;gt;</p>")).toBe("&lt;tag&gt;");
  });
});

describe("relativeTime", () => {
  const now = Date.parse("2026-07-24T12:00:00Z");

  it("buckets recent times", () => {
    expect(relativeTime("2026-07-24T11:59:40Z", now)).toBe("just now");
    expect(relativeTime("2026-07-24T11:35:00Z", now)).toBe("25m ago");
    expect(relativeTime("2026-07-24T07:00:00Z", now)).toBe("5h ago");
    expect(relativeTime("2026-07-23T09:00:00Z", now)).toBe("yesterday");
    expect(relativeTime("2026-07-20T12:00:00Z", now)).toBe("4d ago");
  });

  it("falls back to a short date at 7 days and beyond", () => {
    expect(relativeTime("2026-07-12T12:00:00Z", now)).toBe("Jul 12");
  });
});

describe("formatShortDate", () => {
  it("formats a date-only ISO string", () => {
    expect(formatShortDate("2026-07-21")).toBe("Jul 21");
  });
});
