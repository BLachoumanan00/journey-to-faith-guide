import { describe, expect, it } from "vitest";
import { DAILY_VERSES, dailyVerse } from "./daily-verse";

describe("daily Bible verse", () => {
  it("starts the year with John 3:16", () => {
    expect(dailyVerse(new Date(2026, 0, 1)).en.reference).toBe("John 3:16");
  });

  it("changes on the next local calendar day", () => {
    expect(dailyVerse(new Date(2026, 0, 2)).en.reference).toBe("Psalm 23:1");
  });

  it("returns the same verse throughout the same day", () => {
    expect(dailyVerse(new Date(2026, 4, 20, 1))).toEqual(dailyVerse(new Date(2026, 4, 20, 23)));
  });

  it("always has both Louis Segond and King James text", () => {
    for (const verse of DAILY_VERSES) {
      expect(verse.fr.text.length).toBeGreaterThan(10);
      expect(verse.en.text.length).toBeGreaterThan(10);
    }
  });
});
