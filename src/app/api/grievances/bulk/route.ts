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

interface BulkRowInput {
  text: string;
  district?: string;
  reopenCount?: number;
  prematureClosure?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rows = Array.isArray(body.rows) ? (body.rows as BulkRowInput[]) : [];

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Provide at least 1 grievance row to analyze." },
        { status: 400 }
      );
    }

    if (rows.length > 50) {
      return NextResponse.json(
        { error: "Batch limit is 50 grievances per upload." },
        { status: 400 }
      );
    }

    let totalRedacted = 0;
    let duplicatesLinked = 0;
    let newClustersCreated = 0;
    const processedTickets: Array<{
      ticketCode: string;
      district: string;
      department: string;
      matchedClusterId: string;
      piiCount: number;
    }> = [];

    for (const row of rows) {
      const rawText = typeof row.text === "string" ? row.text.trim().slice(0, 2000) : "";
      if (rawText.length < 8) continue;

      const hintDistrict = ALLOWED_DISTRICTS.includes(row.district as DistrictName)
        ? (row.district as DistrictName)
        : undefined;

      const redaction = redactPII(rawText);
      totalRedacted += redaction.redactedCount;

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

      if (assignedClusterId) {
        duplicatesLinked += 1;
      } else {
        newClustersCreated += 1;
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
            `Detected from batch grievance import (${nlp.language.toUpperCase()})`,
            nlp.explainableReason,
          ],
          sampleHindiText:
            nlp.language === "hi" ? redaction.redactedText : "N/A (English/Hinglish)",
          sampleEnglishText:
            nlp.language === "en" ? redaction.redactedText : nlp.explainableReason,
          ticketCount: 1,
          repeatRate: row.reopenCount && row.reopenCount > 0 ? 55 : 20,
          prematureClosureRate: row.prematureClosure ? 100 : 0,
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

      const reopenCount = Number(row.reopenCount ?? 0);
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
        status: row.prematureClosure
          ? "closed_premature"
          : reopenCount > 0
          ? "reopened"
          : "open",
        reopenCount,
        isRepeat: reopenCount > 0 || Boolean(nlp.matchedClusterId),
        clusterId: assignedClusterId,
        piiRedactedTypes: redaction.redactedTypes,
        consentAudioUsed: false,
        confidence: nlp.confidence,
      };

      const auditEntries: AuditLogEntry[] = [
        {
          id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp: now,
          actor: "AI_PIPELINE",
          action: nlp.matchedClusterId
            ? "BATCH_CLUSTER_LINKED"
            : "BATCH_NEW_CLUSTER",
          targetId: assignedClusterId,
          details: `Batch import ${ticketCode} → ${nlp.department} (${nlp.district}).`,
          confidence: nlp.confidence,
          guardrailNote: "Pre-LLM PII redaction applied to batch record.",
        },
      ];

      await addGrievanceAndLog(
        grievance,
        redaction.redactedCount,
        auditEntries,
        nlp.matchedClusterId,
        newCluster
      );

      processedTickets.push({
        ticketCode,
        district: nlp.district,
        department: nlp.department,
        matchedClusterId: assignedClusterId,
        piiCount: redaction.redactedCount,
      });
    }

    return NextResponse.json({
      summary: {
        processedCount: processedTickets.length,
        duplicatesLinked,
        newClustersCreated,
        totalPiiRedacted: totalRedacted,
      },
      processedTickets,
      updatedDashboard: await getDashboardData(),
    });
  } catch (err) {
    console.error("Bulk ingestion error:", err);
    return NextResponse.json(
      { error: "Failed to process batch grievances." },
      { status: 500 }
    );
  }
}
