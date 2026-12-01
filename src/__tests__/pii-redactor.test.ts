import { describe, it, expect } from "vitest";
import { redactPII } from "@/lib/pii-redactor";

describe("redactPII", () => {
  it("redacts Indian mobile numbers including +91 and spaces", () => {
    const res = redactPII("Call me at +91 98260 12345 or 9826099887 urgently.");
    expect(res.redactedText).not.toContain("98260");
    expect(res.redactedCount).toBe(2);
    expect(res.redactedTypes).toContain("PHONE_NUMBER");
  });

  it("redacts Aadhaar, PAN, email, and personal names", () => {
    const res = redactPII(
      "My name is Rajesh Kumar, Aadhaar 4512 8890 1234, PAN ABCDE1234F, email rajesh@example.com."
    );
    expect(res.redactedText).toContain("[AADHAAR_REDACTED]");
    expect(res.redactedText).toContain("[PAN_REDACTED]");
    expect(res.redactedText).toContain("[EMAIL_REDACTED]");
    expect(res.redactedText).toContain("[NAME_REDACTED]");
    expect(res.redactedCount).toBeGreaterThanOrEqual(4);
  });

  it("leaves non-PII grievance text untouched", () => {
    const text = "Water supply has not been available in our village for five days.";
    const res = redactPII(text);
    expect(res.redactedText).toBe(text);
    expect(res.redactedCount).toBe(0);
  });
});
