import { describe, expect, it } from "vitest";
import {
  normalizeHonorLabel,
  normalizeVenueLabel,
  parsePublicationVenue,
} from "@/lib/publications-utils";

describe("normalizeVenueLabel", () => {
  it("collapses arXiv preprint journal strings", () => {
    expect(normalizeVenueLabel("arXiv preprint arXiv:2602.01725")).toBe("arXiv");
  });

  it("strips DBLP volume suffixes and normalizes FITEE", () => {
    expect(normalizeVenueLabel("ACL (1)")).toBe("ACL");
    expect(normalizeVenueLabel("ECCV (75)")).toBe("ECCV");
    expect(normalizeVenueLabel("Frontiers Inf. Technol. Electron. Eng.")).toBe("FITEE");
  });

  it("leaves conference venues unchanged", () => {
    expect(normalizeVenueLabel("CVPR")).toBe("CVPR");
  });
});

describe("normalizeHonorLabel", () => {
  it("does not emit Findings as an honor badge", () => {
    expect(normalizeHonorLabel("Findings")).toBe("");
    expect(normalizeHonorLabel("oral")).toBe("Oral");
  });
});

describe("parsePublicationVenue", () => {
  it("parses arXiv venue with year", () => {
    expect(parsePublicationVenue("arXiv 2026")).toEqual({
      conference: "arXiv",
      year: "2026",
      honor: null,
    });
  });
});
