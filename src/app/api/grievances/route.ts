import { NextRequest, NextResponse } from "next/server";
import { getPlatformState } from "@/lib/platform-store";
import { redactPII } from "@/lib/pii-redactor";
import { classifyAndClusterGrievance } from "@/lib/nlp-engine";
import { addGrievanceAndLog, getDashboardData } from "@/lib/store";
import { AuditLogEntry, DistrictName, Grievance, RootCauseCluster } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const state = getPlatformState();

  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const department = searchParams.get("department") ?? "ALL";
  const district = searchParams.get("district") ?? "ALL";
  const block = searchParams.get("block") ?? "ALL";
  const category = searchParams.get("category") ?? "ALL";
  const status = searchParams.get("status") ?? "ALL";
  const repeat = searchParams.get("repeat") ?? "ALL";
  const dateFrom = searchParams.get("dateFrom") ?? "";
  const dateTo = searchParams.get("dateTo") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(5, Number(searchParams.get("pageSize") ?? 20)));

  let items = state.grievances;

  if (q) {
    items = items.filter(
      (g) =>
        g.grievanceCode.toLowerCase().includes(q) ||
        g.maskedDescription.toLowerCase().includes(q) ||
        g.village.toLowerCase().includes(q) ||
        g.repeatGroupId.toLowerCase().includes(q)
    );
  }
  if (department !== "ALL") items = items.filter((g) => g.department === department);
  if (district !== "ALL") items = items.filter((g) => g.district === district);
  if (block !== "ALL") items = items.filter((g) => g.block === block);
  if (category !== "ALL") items = items.filter((g) => g.category === category);
  if (status !== "ALL") items = items.filter((g) => g.status === status);
  if (repeat === "repeat") items = items.filter((g) => g.isRepeat);
  if (repeat === "first") items = items.filter((g) => !g.isRepeat);

  if (dateFrom) {
    const fromTs = new Date(dateFrom).getTime();
    if (!Number.isNaN(fromTs)) {
      items = items.filter((g) => new Date(g.submissionDate).getTime() >= fromTs);
    }
  }
  if (dateTo) {
    const toTs = new Date(dateTo).getTime() + 86400000;
    if (!Number.isNaN(toTs)) {
      items = items.filter((g) => new Date(g.submissionDate).getTime() <= toTs);
    }
  }

  const sorted = [...items];
  if (sort === "oldest") {
    sorted.sort((a, b) => new Date(a.submissionDate).getTime() - new Date(b.submissionDate).getTime());
  } else if (sort === "similarity") {
    sorted.sort((a, b) => b.similarityScore - a.similarityScore);
  } else {
    sorted.sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
  }

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return NextResponse.json({
    items: sorted.slice(start, start + pageSize),
    pagination: {
      page: safePage,
      pageSize,
      total,
      totalPages,
    },
  });
}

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

    const redaction = redactPII(rawText);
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
        title: `${nlp.category} — ${nlp.blockWard}`,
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
  } catch {
    return NextResponse.json(
      { error: "Failed to process grievance." },
      { status: 500 }
    );
  }
}
