export type LanguageCode = "hi" | "en" | "hinglish";

export type Department =
  | "PHE / Water Supply"
  | "Energy / DISCOM"
  | "Urban / Municipal"
  | "Revenue & Land"
  | "Food & Civil Supplies";

export type DistrictName =
  | "Indore"
  | "Bhopal"
  | "Jabalpur"
  | "Gwalior"
  | "Rewa";

export type SeverityLevel = "critical" | "high" | "moderate";

export type ClusterStatus =
  | "open"
  | "accepted"
  | "in_progress"
  | "closed"
  | "rejected";

export interface Grievance {
  id: string;
  ticketCode: string;
  redactedText: string;
  language: LanguageCode;
  department: Department;
  category: string;
  district: DistrictName;
  blockWard: string;
  submittedAt: string;
  status: "open" | "closed_premature" | "reopened" | "resolved";
  reopenCount: number;
  isRepeat: boolean;
  clusterId: string;
  duplicateOfId?: string;
  piiRedactedTypes: string[];
  consentAudioUsed: boolean;
  confidence: number;
}

export interface InterventionAction {
  id: string;
  title: string;
  actionType: "Infrastructure" | "SOP Fix" | "Field Audit" | "Preventive Maintenance";
  targetSLA: string;
  expectedRepeatDrop: string;
  serviceStandardRef: string;
}

export interface RootCauseCluster {
  id: string;
  indexCode: string;
  title: string;
  department: Department;
  district: DistrictName;
  blockWard: string;
  severity: SeverityLevel;
  rootCauseSummary: string;
  explainableEvidence: string[];
  sampleHindiText: string;
  sampleEnglishText: string;
  ticketCount: number;
  repeatRate: number; // percentage 0-100
  prematureClosureRate: number; // percentage 0-100
  trendDelta: string; // e.g. "+42% in 7d"
  avgResolutionHours: number;
  serviceStandardRef: string;
  interventions: InterventionAction[];
  status: ClusterStatus;
  officerNotes?: string;
  reviewedAt?: string;
  confidence: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: "PII_SHIELD" | "AI_PIPELINE" | "OFFICER_REVIEW";
  action: string;
  targetId: string;
  details: string;
  confidence?: number;
  guardrailNote: string;
}

export interface PilotMetrics {
  classificationF1: number;
  reviewAcceptanceRate: number;
  repeatComplaintRate: number;
  avgTimeToDetectHours: number;
  actionClosureRate: number;
  totalTicketsAnalyzed: number;
  duplicatesMerged: number;
  piiFieldsRedacted: number;
}

export interface DistrictSummary {
  district: DistrictName;
  totalTickets: number;
  repeatRate: number;
  activeClusters: number;
  prematureClosureRate: number;
  topDepartment: Department;
  coordinates: { x: number; y: number };
}
