import { afterEach, describe, expect, it, vi } from "vitest";
import { adjacentChapter, cleanBibleText, fetchBibleChapter, readerTranslation } from "./bible-reader";

afterEach(() => vi.unstubAllGlobals());

describe("Bible reader", () => {
  it("uses Louis Segond for French", async () => {
    expect(readerTranslation("fr")).toBe("FRLSG");
    const request = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ verse: 1, text: "Au commencement, Dieu créa les cieux et la terre." }] });
    vi.stubGlobal("fetch", request);
    expect(await fetchBibleChapter("genesis", 1, "fr")).toEqual([{ number: 1, text: "Au commencement, Dieu créa les cieux et la terre." }]);
    expect(request).toHaveBeenCalledWith("https://bolls.life/get-text/FRLSG/1/1/", {});
  });
  it("uses King James for English without Strong's numbers", async () => {
    expect(readerTranslation("en")).toBe("KJV");
    const request = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ verse: 16, text: "For God<S>2316</S> so loved the world." }] });
    vi.stubGlobal("fetch", request);
    expect(await fetchBibleChapter("john", 3, "en")).toEqual([{ number: 16, text: "For God so loved the world." }]);
    expect(request).toHaveBeenCalledWith("https://bolls.life/get-text/KJV/43/3/", {});
  });
  it("moves across book boundaries without leaving the Bible", () => {
    expect(adjacentChapter("genesis", 50, 1)).toEqual({ bookId: "exodus", chapter: 1 });
    expect(adjacentChapter("exodus", 1, -1)).toEqual({ bookId: "genesis", chapter: 50 });
    expect(adjacentChapter("genesis", 1, -1)).toBeNull();
    expect(adjacentChapter("revelation", 22, 1)).toBeNull();
  });
  it("rejects nonexistent chapters before requesting text", async () => {
    const request = vi.fn(); vi.stubGlobal("fetch", request);
    await expect(fetchBibleChapter("john", 22, "en")).rejects.toThrow("invalid-chapter");
    expect(request).not.toHaveBeenCalled();
  });
  it("cleans verse markup", () => {
    expect(cleanBibleText("<i>God</i><S>430</S>&nbsp;created &amp; blessed.")).toBe("God created & blessed.");
  });
});