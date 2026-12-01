import { GrievanceRecord, SimilarityThresholds } from "./domain-types";

const STOP_WORDS = new Set([
  "the",
  "is",
  "in",
  "at",
  "of",
  "on",
  "for",
  "to",
  "and",
  "or",
  "a",
  "an",
  "our",
  "has",
  "have",
  "been",
  "not",
  "no",
  "last",
  "days",
  "from",
  "with",
  "there",
  "are",
  "was",
  "we",
  "this",
  "that",
  "में",
  "से",
  "को",
  "का",
  "की",
  "के",
  "है",
  "हैं",
  "नहीं",
  "रहा",
  "रही",
]);

// Cross-script Hindi/Hinglish -> English semantic bridge for TF-IDF matching
const BILINGUAL_SYNONYMS: Record<string, string> = {
  "पानी": "water",
  pani: "water",
  "नल": "water",
  "पेयजल": "water",
  "बिजली": "electricity",
  bijli: "electricity",
  "ट्रांसफार्मर": "transformer",
  "पेंशन": "pension",
  "राशन": "ration",
  "अनाज": "ration",
  "अंगूठा": "biometric",
  angutha: "biometric",
  "नामांतरण": "mutation",
  namantaran: "mutation",
  "छात्रवृत्ति": "scholarship",
  "गाँव": "village",
  gaon: "village",
  "नाली": "drain",
  naali: "drain",
  "कचरा": "waste",
  kachra: "waste",
  "दिनों": "days",
  din: "days",
};

export function normalizeText(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map((w) => BILINGUAL_SYNONYMS[w] ?? w)
    .filter((w) => w.length > 2);
}

export function computeTfIdfCosine(textA: string, textB: string): number {
  const tokensA = normalizeText(textA);
  const tokensB = normalizeText(textB);
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const vocab = new Set([...tokensA, ...tokensB]);
  const tfA = new Map<string, number>();
  const tfB = new Map<string, number>();

  for (const t of tokensA) tfA.set(t, (tfA.get(t) ?? 0) + 1);
  for (const t of tokensB) tfB.set(t, (tfB.get(t) ?? 0) + 1);

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const term of vocab) {
    const a = (tfA.get(term) ?? 0) / tokensA.length;
    const b = (tfB.get(term) ?? 0) / tokensB.length;
    dot += a * b;
    magA += a * a;
    magB += b * b;
  }

  if (magA === 0 || magB === 0) return 0;
  return Number((dot / (Math.sqrt(magA) * Math.sqrt(magB))).toFixed(2));
}

export function scoreGrievancePair(
  a: Pick<GrievanceRecord, "maskedDescription" | "department" | "district" | "block" | "category">,
  b: Pick<GrievanceRecord, "maskedDescription" | "department" | "district" | "block" | "category">
): { score: number; reasons: string[] } {
  const textSim = computeTfIdfCosine(a.maskedDescription, b.maskedDescription);
  let bonus = 0;
  const reasons: string[] = [];

  if (textSim >= 0.45) {
    reasons.push(`TF-IDF text similarity ${(textSim * 100).toFixed(0)}%`);
  }
  if (a.department === b.department) {
    bonus += 0.14;
    reasons.push(`Same department (${a.department})`);
  }
  if (a.category === b.category) {
    bonus += 0.12;
    reasons.push(`Same category (${a.category})`);
  }
  if (a.district === b.district && a.block === b.block) {
    bonus += 0.14;
    reasons.push(`Same block (${a.block}, ${a.district})`);
  } else if (a.district === b.district) {
    bonus += 0.06;
    reasons.push(`Same district (${a.district})`);
  }

  const combined = Math.min(0.99, Number((textSim * 0.65 + bonus).toFixed(2)));
  return { score: combined, reasons };
}

export function classifySimilarityBand(
  score: number,
  thresholds: SimilarityThresholds
): "Very High (0.90–1.00)" | "High (0.75–0.89)" | "Possible (0.60–0.74)" | null {
  if (score >= thresholds.veryHigh) return "Very High (0.90–1.00)";
  if (score >= thresholds.high) return "High (0.75–0.89)";
  if (score >= thresholds.possible) return "Possible (0.60–0.74)";
  return null;
}
