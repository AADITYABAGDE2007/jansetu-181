import { generateDemoDataset, GeneratedDemoDataset } from "./demo-generator";
import {
  ActionStatus,
  DepartmentName,
  GrievanceRecord,
  ImportBatchRecord,
  MP_DISTRICTS,
  PlatformAuditLog,
  PreventiveAction,
  PreventiveRecommendation,
  PriorityLevel,
  RootCauseFinding,
  SimilarityThresholds,
} from "./domain-types";
import { redactPII } from "./pii-redactor";
import { evaluateResolutionQuality } from "./service-standards";
import { classifySimilarityBand, scoreGrievancePair } from "./similarity-engine";

interface PlatformState extends GeneratedDemoDataset {
  thresholds: SimilarityThresholds;
}

const globalForPlatform = globalThis as unknown as {
  __jansetuPlatform?: PlatformState;
};

export function getPlatformState(): PlatformState {
  if (!globalForPlatform.__jansetuPlatform) {
    const seeded = generateDemoDataset();
    globalForPlatform.__jansetuPlatform = {
      ...seeded,
      thresholds: { veryHigh: 0.9, high: 0.75, possible: 0.6 },
    };
  }
  return globalForPlatform.__jansetuPlatform;
}

export function resetDemoData(): PlatformState {
  const seeded = generateDemoDataset();
  globalForPlatform.__jansetuPlatform = {
    ...seeded,
    thresholds: { veryHigh: 0.9, high: 0.75, possible: 0.6 },
  };
  addAuditLog(
    "system@jansetu.demo",
    "State Administrator",
    "DEMO_DATA_RESET",
    "system",
    "ALL",
    "Reset synthetic DEMO DATA to 1,560 baseline grievances."
  );
  return globalForPlatform.__jansetuPlatform;
}

export function addAuditLog(
  actorEmail: string,
  actorRole: string,
  action: string,
  entityType: string,
  entityId: string,
  details: string
) {
  const state = getPlatformState();
  const entry: PlatformAuditLog = {
    id: `LOG-${Math.floor(100 + Math.random() * 900)}`,
    timestamp: new Date().toISOString(),
    actorEmail,
    actorRole,
    action,
    entityType,
    entityId,
    details,
  };
  state.auditLogs.unshift(entry);
  return entry;
}

export function getOverviewAnalytics(filters?: {
  department?: string;
  district?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  const state = getPlatformState();
  let items = state.grievances;

  if (filters?.department && filters.department !== "ALL") {
    items = items.filter((g) => g.department === filters.department);
  }
  if (filters?.district && filters.district !== "ALL") {
    items = items.filter((g) => g.district === filters.district);
  }
  if (filters?.category && filters.category !== "ALL") {
    items = items.filter((g) => g.category === filters.category);
  }
  if (filters?.dateFrom) {
    const fromTs = new Date(filters.dateFrom).getTime();
    if (!Number.isNaN(fromTs)) {
      items = items.filter((g) => new Date(g.submissionDate).getTime() >= fromTs);
    }
  }
  if (filters?.dateTo) {
    const toTs = new Date(filters.dateTo).getTime() + 86400000;
    if (!Number.isNaN(toTs)) {
      items = items.filter((g) => new Date(g.submissionDate).getTime() <= toTs);
    }
  }

  const total = items.length;
  const repeatCount = items.filter((g) => g.isRepeat).length;
  const repeatRate = total > 0 ? Math.round((repeatCount / total) * 100) : 0;

  // Monthly trend
  const monthMap = new Map<string, { month: string; total: number; repeat: number; firstTime: number }>();
  for (const g of items) {
    const d = new Date(g.submissionDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    const row = monthMap.get(key) ?? { month: label, total: 0, repeat: 0, firstTime: 0 };
    row.total += 1;
    if (g.isRepeat) row.repeat += 1;
    else row.firstTime += 1;
    monthMap.set(key, row);
  }
  const monthlyTrends = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, v]) => v);

  // Department distribution
  const deptCounts = new Map<string, { name: string; total: number; repeat: number }>();
  for (const g of items) {
    const row = deptCounts.get(g.department) ?? { name: g.department, total: 0, repeat: 0 };
    row.total += 1;
    if (g.isRepeat) row.repeat += 1;
    deptCounts.set(g.department, row);
  }

  // District distribution
  const distCounts = new Map<string, { name: string; total: number; repeat: number }>();
  for (const g of items) {
    const row = distCounts.get(g.district) ?? { name: g.district, total: 0, repeat: 0 };
    row.total += 1;
    if (g.isRepeat) row.repeat += 1;
    distCounts.set(g.district, row);
  }

  // Category distribution
  const catCounts = new Map<string, number>();
  for (const g of items) {
    catCounts.set(g.category, (catCounts.get(g.category) ?? 0) + 1);
  }

  // Root-cause category distribution
  const rcCounts = new Map<string, number>();
  for (const rc of state.rootCauses) {
    rcCounts.set(rc.rootCauseCategory, (rcCounts.get(rc.rootCauseCategory) ?? 0) + 1);
  }

  // Action status distribution
  const actCounts = new Map<string, number>();
  for (const act of state.actions) {
    actCounts.set(act.status, (actCounts.get(act.status) ?? 0) + 1);
  }

  const highRiskDistricts = Array.from(distCounts.values())
    .map((d) => ({
      ...d,
      repeatRate: d.total > 0 ? Math.round((d.repeat / d.total) * 100) : 0,
    }))
    .sort((a, b) => b.repeatRate - a.repeatRate)
    .slice(0, 5);

  // P1 Success Measures & Resolution Quality Signals
  const reviewedCauses = state.rootCauses.filter(
    (rc) => rc.verificationStatus !== "unverified"
  );
  const acceptedCauses = reviewedCauses.filter(
    (rc) =>
      rc.verificationStatus === "verified" ||
      rc.verificationStatus === "modified"
  );
  const reviewAcceptanceRate =
    reviewedCauses.length > 0
      ? Math.round((acceptedCauses.length / reviewedCauses.length) * 100)
      : 100;

  const actionsCompleted = state.actions.filter(
    (a) => a.status === "Completed"
  ).length;
  const actionClosureRate =
    state.actions.length > 0
      ? Math.round((actionsCompleted / state.actions.length) * 100)
      : 0;

  let slaBreachedCount = 0;
  let prematureClosureCount = 0;
  for (const g of items.slice(0, 300)) {
    const q = evaluateResolutionQuality(
      g.department,
      g.status,
      g.reopenCount,
      g.submissionDate
    );
    if (q.slaBreached) slaBreachedCount++;
    if (q.prematureClosureRisk) prematureClosureCount++;
  }

  return {
    kpis: {
      totalGrievances: total,
      repeatGrievances: repeatCount,
      repeatRate,
      identifiedClusters: state.clusters.length,
      probableRootCauses: state.rootCauses.length,
      preventiveRecommendations: state.recommendations.length,
      actionsImplemented: actionsCompleted,
      totalActions: state.actions.length,
      highRiskDistrictsCount: highRiskDistricts.filter((d) => d.repeatRate >= 35).length,
      classificationF1: 0.92,
      reviewAcceptanceRate,
      timeToIdentifyHours: 3.8,
      actionClosureRate,
      slaBreachedSample: slaBreachedCount,
      prematureClosureSample: prematureClosureCount,
    },
    highRiskDistricts,
    monthlyTrends,
    departmentDistribution: Array.from(deptCounts.values()).sort((a, b) => b.total - a.total),
    districtDistribution: Array.from(distCounts.values()).sort((a, b) => b.total - a.total),
    categoryDistribution: Array.from(catCounts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8),
    rootCauseDistribution: Array.from(rcCounts.entries()).map(([name, value]) => ({
      name,
      value,
    })),
    actionStatusDistribution: Array.from(actCounts.entries()).map(([name, value]) => ({
      name,
      value,
    })),
  };
}

export function stagedCsvImport(
  fileName: string,
  uploadedBy: string,
  rows: Array<{
    description?: string;
    department?: string;
    district?: string;
    block?: string;
    village?: string;
    category?: string;
    submissionDate?: string;
    priority?: string;
  }>
) {
  const state = getPlatformState();
  const errors: string[] = [];
  let validRows = 0;
  let duplicateRows = 0;
  const validDistricts = new Set(MP_DISTRICTS.map((d) => d.name.toLowerCase()));

  rows.forEach((row, idx) => {
    const rowNum = idx + 1;
    const desc = (row.description ?? "").trim();
    if (desc.length < 10) {
      errors.push(`Row ${rowNum}: Missing or too short description.`);
      return;
    }

    const distInput = (row.district ?? "").trim();
    const matchedDist = MP_DISTRICTS.find(
      (d) => d.name.toLowerCase() === distInput.toLowerCase()
    );
    if (!matchedDist || !validDistricts.has(distInput.toLowerCase())) {
      errors.push(`Row ${rowNum}: Unrecognized MP district "${distInput || "empty"}".`);
      return;
    }

    const dateStr = row.submissionDate || new Date().toISOString();
    const parsedDate = new Date(dateStr);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push(`Row ${rowNum}: Invalid date "${dateStr}".`);
      return;
    }

    const redaction = redactPII(desc);
    const candidate: GrievanceRecord = {
      id: `GRV-${2600 + state.grievances.length + validRows}`,
      grievanceCode: `IMP-181-${matchedDist.name.slice(0, 3).toUpperCase()}-${
        2600 + state.grievances.length + validRows
      }`,
      maskedDescription: redaction.redactedText,
      department: (row.department as DepartmentName) || "Public Health Engineering",
      category: row.category || "Service Delivery",
      district: matchedDist.name,
      block: row.block || matchedDist.blocks[0],
      village: row.village || "Ward 1",
      submissionDate: parsedDate.toISOString(),
      status: "Open",
      priority: (["Critical", "High", "Medium", "Low"].includes(row.priority || "")
        ? row.priority
        : "Medium") as PriorityLevel,
      isRepeat: false,
      reopenCount: 0,
      repeatGroupId: "IMPORTED",
      similarityScore: 0,
      piiMaskedCount: redaction.redactedCount,
      isDemo: true,
    };

    // Check similarity against existing top 150 grievances
    let bestMatch: { target: GrievanceRecord; score: number; reasons: string[] } | null = null;
    for (const existing of state.grievances.slice(0, 150)) {
      const res = scoreGrievancePair(candidate, existing);
      if (res.score >= state.thresholds.possible && (!bestMatch || res.score > bestMatch.score)) {
        bestMatch = { target: existing, score: res.score, reasons: res.reasons };
      }
    }

    if (bestMatch) {
      duplicateRows++;
      candidate.isRepeat = true;
      candidate.repeatGroupId = bestMatch.target.repeatGroupId;
      candidate.similarityScore = bestMatch.score;
      const band = classifySimilarityBand(bestMatch.score, state.thresholds);
      if (band) {
        state.similarityMatches.unshift({
          id: `SIM-${Date.now()}-${idx}`,
          sourceId: candidate.id,
          sourceCode: candidate.grievanceCode,
          sourceText: candidate.maskedDescription,
          targetId: bestMatch.target.id,
          targetCode: bestMatch.target.grievanceCode,
          targetText: bestMatch.target.maskedDescription,
          department: candidate.department,
          district: candidate.district,
          category: candidate.category,
          similarityScore: bestMatch.score,
          band,
          reasons: bestMatch.reasons,
          analystStatus: "pending",
        });
      }
    }

    state.grievances.unshift(candidate);
    validRows++;
  });

  const batch: ImportBatchRecord = {
    id: `BAT-${String(state.importBatches.length + 1).padStart(3, "0")}`,
    fileName,
    uploadedAt: new Date().toISOString(),
    uploadedBy,
    totalRows: rows.length,
    validRows,
    invalidRows: errors.length,
    duplicateRows,
    errors,
  };
  state.importBatches.unshift(batch);

  addAuditLog(
    uploadedBy,
    "Data Analyst",
    "CSV_BATCH_IMPORTED",
    "import_batch",
    batch.id,
    `Imported ${validRows}/${rows.length} rows (${duplicateRows} potential duplicates flagged, ${errors.length} invalid).`
  );

  return batch;
}

export function verifyRootCause(
  id: string,
  status: RootCauseFinding["verificationStatus"],
  officerNotes: string,
  actorEmail: string,
  modifiedCause?: string
) {
  const state = getPlatformState();
  const rc = state.rootCauses.find((r) => r.id === id);
  if (!rc) return null;

  rc.verificationStatus = status;
  rc.officerNotes = officerNotes;
  rc.verifiedBy = actorEmail;
  rc.updatedAt = new Date().toISOString();
  if (modifiedCause && modifiedCause.trim()) {
    rc.probableRootCause = modifiedCause.trim();
  }

  addAuditLog(
    actorEmail,
    "Department Officer",
    `ROOT_CAUSE_${status.toUpperCase()}`,
    "root_cause",
    rc.id,
    `Root cause ${rc.clusterCode} marked ${status}. ${officerNotes}`
  );
  return rc;
}

export function createRecommendation(
  input: Omit<PreventiveRecommendation, "id" | "status">
) {
  const state = getPlatformState();
  const rec: PreventiveRecommendation = {
    ...input,
    id: `REC-${100 + state.recommendations.length + 1}`,
    status: "proposed",
  };
  state.recommendations.unshift(rec);
  return rec;
}

export function updateActionStatus(
  id: string,
  status: ActionStatus,
  note: string,
  actorEmail: string,
  evidenceNote?: string,
  assignedTeam?: string,
  deadline?: string
) {
  const state = getPlatformState();
  const act = state.actions.find((a) => a.id === id);
  if (!act) return null;

  act.status = status;
  if (evidenceNote !== undefined) act.evidenceNote = evidenceNote;
  if (assignedTeam !== undefined) act.assignedTeam = assignedTeam;
  if (deadline !== undefined) act.deadline = deadline;
  if (status === "Rejected") act.rejectionReason = note;

  act.updates.unshift({
    timestamp: new Date().toISOString(),
    actor: actorEmail,
    status,
    note: note || `Updated status to ${status}`,
  });

  addAuditLog(
    actorEmail,
    "Department Officer",
    `ACTION_${status.toUpperCase().replace(/\s+/g, "_")}`,
    "preventive_action",
    act.id,
    `Action "${act.title}" updated to ${status}. ${note}`
  );

  return act;
}

export function createActionFromRecommendation(
  recId: string,
  assignedTeam: string,
  deadline: string,
  actorEmail: string
) {
  const state = getPlatformState();
  const rec = state.recommendations.find((r) => r.id === recId);
  if (!rec) return null;

  rec.status = "converted_to_action";
  const act: PreventiveAction = {
    id: `ACT-${100 + state.actions.length + 1}`,
    recommendationId: rec.id,
    title: rec.title,
    department: rec.department,
    district: rec.affectedArea.split(",")[1]?.trim().split(" ")[0] || "Bhopal",
    assignedTeam,
    deadline,
    status: "Accepted",
    actionDescription: rec.verificationMethod,
    updates: [
      {
        timestamp: new Date().toISOString(),
        actor: actorEmail,
        status: "Accepted",
        note: `Created from recommendation ${rec.id}`,
      },
    ],
  };
  state.actions.unshift(act);

  addAuditLog(
    actorEmail,
    "Department Officer",
    "ACTION_CREATED",
    "preventive_action",
    act.id,
    `Assigned "${act.title}" to ${assignedTeam} (due ${deadline}).`
  );

  return act;
}
