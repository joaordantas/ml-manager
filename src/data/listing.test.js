import { describe, expect, it } from "vitest";
import {
  checklistProgress,
  hasListingDraft,
  LISTING_CHECKLIST,
  listingTemplate,
  normalizeListing,
} from "./listing";
import { normalizeProduct } from "./products";

describe("normalizeListing", () => {
  it("produto antigo ganha rascunho vazio", () => {
    const listing = normalizeProduct({ name: "X" }).listingDraft;
    expect(listing.title).toBe("");
    expect(hasListingDraft(listing)).toBe(false);
    expect(checklistProgress(listing)).toEqual({ done: 0, total: LISTING_CHECKLIST.length });
  });

  it("só aceita true no checklist e ignora chaves desconhecidas", () => {
    const listing = normalizeListing({ checklist: { fotos: true, estoque: "sim", inventado: true } });
    expect(listing.checklist.fotos).toBe(true);
    expect(listing.checklist.estoque).toBe(false);
    expect("inventado" in listing.checklist).toBe(false);
    expect(checklistProgress(listing).done).toBe(1);
  });
});

describe("listingTemplate", () => {
  it("usa o nome e deixa lacunas em vez de inventar dados", () => {
    const template = listingTemplate({ name: "Garrafa Térmica 1L" });
    expect(template.title).toBe("Garrafa Térmica 1L");
    expect(template.description).toContain("[marca]");
  });
});
