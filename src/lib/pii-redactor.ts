export interface RedactionResult {
  redactedText: string;
  redactedTypes: string[];
  redactedCount: number;
}

const PII_PATTERNS: Array<{ type: string; regex: RegExp; replacement: string }> = [
  {
    type: "AADHAAR_ID",
    regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    replacement: "[AADHAAR_REDACTED]",
  },
  {
    type: "PHONE_NUMBER",
    regex: /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g,
    replacement: "[PHONE_REDACTED]",
  },
  {
    type: "PAN_ID",
    regex: /\b[A-Z]{5}\d{4}[A-Z]\b/g,
    replacement: "[PAN_REDACTED]",
  },
  {
    type: "EMAIL",
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    replacement: "[EMAIL_REDACTED]",
  },
  {
    type: "PERSON_NAME",
    regex:
      /(?:my name is|i am|naam|मेरा नाम|मैं)\s+([A-Za-z\u0900-\u097F]+(?:\s+[A-Za-z\u0900-\u097F]+){0,2})/gi,
    replacement: "मेरा नाम [NAME_REDACTED]",
  },
  {
    type: "HOUSE_ADDRESS",
    regex:
      /(?:house\s*no\.?|h\.?\s*no\.?|flat\s*no\.?|मकान\s*नंबर|मकान\s*नं\.?)\s*[:#-]?\s*[A-Za-z0-9\-\/]+/gi,
    replacement: "[ADDRESS_REDACTED]",
  },
];

/**
 * Deterministic pre-LLM privacy shield.
 * Redacts personal identifiers before text is stored or sent to any AI model.
 */
export function redactPII(rawText: string): RedactionResult {
  let redactedText = rawText;
  const redactedTypes = new Set<string>();
  let redactedCount = 0;

  for (const rule of PII_PATTERNS) {
    const matches = redactedText.match(rule.regex);
    if (matches && matches.length > 0) {
      redactedTypes.add(rule.type);
      redactedCount += matches.length;
      redactedText = redactedText.replace(rule.regex, rule.replacement);
    }
  }

  return {
    redactedText,
    redactedTypes: Array.from(redactedTypes),
    redactedCount,
  };
}
