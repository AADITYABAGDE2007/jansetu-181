import { NextRequest, NextResponse } from "next/server";
import { redactPII } from "@/lib/pii-redactor";
import { classifyAndClusterGrievance } from "@/lib/nlp-engine";
import { addGrievanceAndLog, getDashboardData } from "@/lib/store";
import {
  AuditLogEntry,
  DistrictName,
  Grievance,
  RootCauseCluster,
} from "@/lib/types";

const ALLOWED_DISTRICTS: DistrictName[] = [
  "Indore",
  "Bhopal",
  "Jabalpur",
  "Gwalior",
  "Rewa",
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawText = typeof body.text === "string" ? body.text.trim() : "";
    const hintDistrict = ALLOWED_DISTRICTS.includes(body.district as DistrictName)
      ? (body.district as DistrictName)
      : undefined;
    const consentAudioUsed = Boolean(body.consentAudioUsed);
    const isRepeat = Boolean(body.isRepeat);

    if (!rawText || rawText.length < 8) {
      return NextResponse.json(
        { error: "Please enter a grievance description (at least 8 characters)." },
        { status: 400 }
      );
    }
    if (rawText.length > 2000) {
      return NextResponse.json(
        { error: "Grievance text must be 2000 characters or fewer." },
        { status: 400 }
      );
    }

    // 1. Deterministic Pre-LLM Privacy Shield
    const redaction = redactPII(rawText);

    // 2. Bilingual Classification & Root-Cause Cluster Matching
    const { clusters } = await getDashboardData();
    const nlp = await classifyAndClusterGrievance(
      redaction.redactedText,
      clusters,
      hintDistrict
    );

    const now = new Date().toISOString();
    const grievanceId = `GRV-${Math.floor(9100 + Math.random() * 899)}`;
    const ticketCode = `CMH-181-${nlp.district.slice(0, 3).toUpperCase()}-${Math.floor(
      1000 + Math.random() * 8999
    )}`;

    let assignedClusterId = nlp.matchedClusterId;
    let newCluster: RootCauseCluster | undefined;

    if (!assignedClusterId) {
      const nextNum = clusters.length + 1;
      const indexCode = nextNum < 10 ? `0${nextNum}` : `${nextNum}`;
      assignedClusterId = `CL-${indexCode}`;
      newCluster = {
        id: assignedClusterId,
        indexCode,
        title: `${nlp.category.toUpperCase()} — ${nlp.blockWard.toUpperCase()}`,
        department: nlp.department,
        district: nlp.district,
        blockWard: nlp.blockWard,
        severity: nlp.severity,
        rootCauseSummary: nlp.explainableReason,
        explainableEvidence: [
          `Newly detected ${nlp.language.toUpperCase()} grievance pattern`,
          nlp.explainableReason,
        ],
        sampleHindiText:
          nlp.language === "hi" ? redaction.redactedText : "N/A (English/Hinglish)",
        sampleEnglishText:
          nlp.language === "en" ? redaction.redactedText : nlp.explainableReason,
        ticketCount: 1,
        repeatRate: isRepeat ? 50 : 18,
        prematureClosureRate: 0,
        trendDelta: "New Cluster",
        avgResolutionHours: 24,
        serviceStandardRef: "MP PSG Act 2010 · General SLA",
        interventions: [
          {
            id: `INT-${indexCode}A`,
            title: nlp.recommendedIntervention,
            actionType: "Field Audit",
            targetSLA: "48 Hours",
            expectedRepeatDrop: "-50% repeat risk",
            serviceStandardRef: "CMH-181 Advisory",
          },
        ],
        status: "open",
        confidence: nlp.confidence,
      };
    }

    const grievance: Grievance = {
      id: grievanceId,
      ticketCode,
      redactedText: redaction.redactedText,
      language: nlp.language,
      department: nlp.department,
      category: nlp.category,
      district: nlp.district,
      blockWard: nlp.blockWard,
      submittedAt: now,
      status: isRepeat ? "reopened" : "open",
      reopenCount: isRepeat ? 1 : 0,
      isRepeat,
      clusterId: assignedClusterId,
      piiRedactedTypes: redaction.redactedTypes,
      consentAudioUsed,
      confidence: nlp.confidence,
    };

    const auditEntries: AuditLogEntry[] = [
      {
        id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: now,
        actor: "AI_PIPELINE",
        action: nlp.matchedClusterId
          ? "DUPLICATE_CLUSTER_LINKED"
          : "NEW_ROOT_CAUSE_CLUSTER",
        targetId: assignedClusterId,
        details: `${ticketCode} (${nlp.language.toUpperCase()}) → ${nlp.department} (${nlp.district}). ${nlp.explainableReason}`,
        confidence: nlp.confidence,
        guardrailNote: nlp.usedGemini
          ? "Gemini 3.8 Flash structured output; advisory only."
          : "Deterministic bilingual fallback; advisory only.",
      },
    ];

    if (redaction.redactedCount > 0) {
      auditEntries.push({
        id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: now,
        actor: "PII_SHIELD",
        action: "PRE_LLM_REDACTION",
        targetId: grievanceId,
        details: `Redacted ${redaction.redactedCount} sensitive token(s): ${redaction.redactedTypes.join(", ")}.`,
        guardrailNote: "Identities stripped before AI classification.",
      });
    }

    await addGrievanceAndLog(
      grievance,
      redaction.redactedCount,
      auditEntries,
      nlp.matchedClusterId,
      newCluster
    );

    return NextResponse.json({
      grievance,
      classification: nlp,
      redaction,
      updatedDashboard: await getDashboardData(),
    });
  } catch (err) {
    console.error("Grievance ingestion error:", err);
    return NextResponse.json(
      { error: "Failed to process grievance." },
      { status: 500 }
    );
  }
}
