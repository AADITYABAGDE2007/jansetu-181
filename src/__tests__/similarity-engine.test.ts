import { describe, it, expect } from "vitest";
import {
  classifySimilarityBand,
  computeTfIdfCosine,
  normalizeText,
  scoreGrievancePair,
} from "@/lib/similarity-engine";

describe("similarity-engine", () => {
  it("normalizes text and strips stop-words and redaction placeholders", () => {
    const tokens = normalizeText("Water supply in [NAME_REDACTED] village for five days!");
    expect(tokens).toContain("water");
    expect(tokens).toContain("supply");
    expect(tokens).not.toContain("name_redacted");
  });

  it("computes high similarity for semantically related water complaints in same block", () => {
    const a = {
      maskedDescription: "Water supply has not been available in our village for five days.",
      department: "Public Health Engineering" as const,
      district: "Sehore",
      block: "Ichhawar",
      category: "Drinking Water Supply",
    };
    const b = {
      maskedDescription: "No drinking water supply available in our village for last week.",
      department: "Public Health Engineering" as const,
      district: "Sehore",
      block: "Ichhawar",
      category: "Drinking Water Supply",
    };
    const cosine = computeTfIdfCosine(a.maskedDescription, b.maskedDescription);
    expect(cosine).toBeGreaterThan(0.35);

    const paired = scoreGrievancePair(a, b);
    expect(paired.score).toBeGreaterThanOrEqual(0.6);
    expect(paired.reasons.length).toBeGreaterThanOrEqual(2);
  });

  it("matches Hindi Devanagari water complaint with English water complaint via bilingual bridge", () => {
    const cosine = computeTfIdfCosine(
      "गाँव में पानी नहीं आ रहा",
      "Water not available in village"
    );
    expect(cosine).toBeGreaterThanOrEqual(0.5);
  });

  it("classifies similarity bands using configurable thresholds", () => {
    const thresholds = { veryHigh: 0.9, high: 0.75, possible: 0.6 };
    expect(classifySimilarityBand(0.93, thresholds)).toBe("Very High (0.90–1.00)");
    expect(classifySimilarityBand(0.81, thresholds)).toBe("High (0.75–0.89)");
    expect(classifySimilarityBand(0.65, thresholds)).toBe("Possible (0.60–0.74)");
    expect(classifySimilarityBand(0.45, thresholds)).toBeNull();
  });
});
