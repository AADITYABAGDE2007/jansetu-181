export type UserRole =
  | "state_admin"
  | "department_officer"
  | "district_officer"
  | "data_analyst";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  department?: string;
  district?: string;
}

export const DEMO_USERS: DemoUser[] = [
  {
    id: "USR-ADMIN",
    name: "Dr. Arvind Kulkarni",
    email: "admin.psm@mp.demo.gov.in",
    role: "state_admin",
    roleLabel: "State Administrator",
  },
  {
    id: "USR-DEPT",
    name: "Er. Sunita Verma",
    email: "phe.officer@mp.demo.gov.in",
    role: "department_officer",
    roleLabel: "Department Officer",
    department: "Public Health Engineering",
  },
  {
    id: "USR-DIST",
    name: "Raghavendra Singh",
    email: "collector.sehore@mp.demo.gov.in",
    role: "district_officer",
    roleLabel: "District Officer",
    district: "Sehore",
  },
  {
    id: "USR-ANALYST",
    name: "Priya Deshmukh",
    email: "analyst.181@mp.demo.gov.in",
    role: "data_analyst",
    roleLabel: "Data Analyst",
  },
];

export const MP_DEPARTMENTS = [
  "Public Health Engineering",
  "Panchayat and Rural Development",
  "Revenue",
  "Food and Civil Supplies",
  "Social Justice",
  "Energy",
  "Public Health and Family Welfare",
  "Urban Administration",
  "School Education",
  "Agriculture",
] as const;

export type DepartmentName = (typeof MP_DEPARTMENTS)[number];

export interface DistrictGeo {
  name: string;
  division: string;
  lat: number;
  lng: number;
  blocks: string[];
}

export const MP_DISTRICTS: DistrictGeo[] = [
  { name: "Bhopal", division: "Bhopal", lat: 23.2599, lng: 77.4126, blocks: ["Phanda", "Berasia", "Kolar"] },
  { name: "Indore", division: "Indore", lat: 22.7196, lng: 75.8577, blocks: ["Mhow", "Sanwer", "Depalpur"] },
  { name: "Jabalpur", division: "Jabalpur", lat: 23.1815, lng: 79.9864, blocks: ["Patan", "Sihora", "Shahpura"] },
  { name: "Gwalior", division: "Gwalior", lat: 26.2183, lng: 78.1828, blocks: ["Dabra", "Bhitarwar", "Morar"] },
  { name: "Rewa", division: "Rewa", lat: 24.5362, lng: 81.3037, blocks: ["Sirmour", "Mauganj", "Teonthar"] },
  { name: "Sehore", division: "Bhopal", lat: 23.2032, lng: 77.0844, blocks: ["Ichhawar", "Ashta", "Budhni"] },
  { name: "Ujjain", division: "Ujjain", lat: 23.1765, lng: 75.7885, blocks: ["Badnagar", "Mahidpur", "Tarana"] },
  { name: "Sagar", division: "Sagar", lat: 23.8388, lng: 78.7378, blocks: ["Bina", "Khurai", "Rehli"] },
  { name: "Satna", division: "Rewa", lat: 24.6005, lng: 80.8322, blocks: ["Maihar", "Nagod", "Amarpatan"] },
  { name: "Chhindwara", division: "Jabalpur", lat: 22.0574, lng: 78.9382, blocks: ["Parasia", "Pandhurna", "Sausar"] },
  { name: "Ratlam", division: "Ujjain", lat: 23.5315, lng: 75.0367, blocks: ["Jaora", "Alot", "Sailana"] },
  { name: "Dewas", division: "Ujjain", lat: 22.9676, lng: 76.0534, blocks: ["Bagli", "Kannod", "Khategaon"] },
];

export type PriorityLevel = "Critical" | "High" | "Medium" | "Low";
export type ConfidenceLevel = "High" | "Medium" | "Low";

export type RootCauseCategory =
  | "Administrative delay"
  | "Staff shortage"
  | "Infrastructure failure"
  | "Fund/payment delay"
  | "Document verification bottleneck"
  | "Service delivery failure"
  | "Poor maintenance"
  | "Coordination failure"
  | "Policy/process ambiguity"
  | "Unknown";

export type ActionStatus =
  | "Pending"
  | "Accepted"
  | "In Progress"
  | "Under Verification"
  | "Completed"
  | "Rejected"
  | "Overdue";

export interface GrievanceRecord {
  id: string;
  grievanceCode: string;
  maskedDescription: string;
  department: DepartmentName;
  category: string;
  district: string;
  block: string;
  village: string;
  submissionDate: string; // ISO
  status: "Open" | "In Progress" | "Closed - Unverified" | "Reopened" | "Resolved";
  priority: PriorityLevel;
  isRepeat: boolean;
  reopenCount: number;
  repeatGroupId: string;
  similarityScore: number;
  piiMaskedCount: number;
  isDemo: true;
}

export interface SimilarityMatch {
  id: string;
  sourceId: string;
  sourceCode: string;
  sourceText: string;
  targetId: string;
  targetCode: string;
  targetText: string;
  department: DepartmentName;
  district: string;
  category: string;
  similarityScore: number;
  band: "Very High (0.90–1.00)" | "High (0.75–0.89)" | "Possible (0.60–0.74)";
  reasons: string[];
  analystStatus: "pending" | "confirmed" | "rejected";
}

export interface GrievanceCluster {
  id: string;
  clusterCode: string;
  title: string;
  department: DepartmentName;
  district: string;
  block: string;
  villages: string[];
  category: string;
  grievanceCount: number;
  repeatCount: number;
  firstOccurrence: string;
  latestOccurrence: string;
  recurrenceFrequency: string;
  avgSimilarity: number;
}

export interface RootCauseFinding {
  id: string;
  clusterId: string;
  clusterCode: string;
  probableRootCause: string;
  rootCauseCategory: RootCauseCategory;
  supportingEvidence: string[];
  relatedGrievanceCount: number;
  affectedLocations: string[];
  department: DepartmentName;
  district: string;
  confidenceLevel: ConfidenceLevel;
  alternativeExplanations: string[];
  missingEvidence: string[];
  verificationSteps: string[];
  verificationStatus: "unverified" | "verified" | "modified" | "rejected";
  officerNotes?: string;
  verifiedBy?: string;
  updatedAt?: string;
}

export interface PreventiveRecommendation {
  id: string;
  rootCauseId: string;
  title: string;
  relatedRootCause: string;
  department: DepartmentName;
  responsibleRole: string;
  affectedArea: string;
  priority: PriorityLevel;
  priorityScore: number;
  expectedOutcome: string;
  supportingEvidence: string;
  suggestedDeadline: string;
  verificationMethod: string;
  status: "proposed" | "converted_to_action" | "edited";
}

export interface PreventiveAction {
  id: string;
  recommendationId?: string;
  title: string;
  department: DepartmentName;
  district: string;
  assignedTeam: string;
  deadline: string;
  status: ActionStatus;
  actionDescription: string;
  evidenceNote?: string;
  rejectionReason?: string;
  updates: Array<{
    timestamp: string;
    actor: string;
    status: ActionStatus;
    note: string;
  }>;
}

export interface PreventionImpactWindow {
  id: string;
  interventionTitle: string;
  department: DepartmentName;
  district: string;
  affectedLocations: string;
  before30dCount: number;
  after30dCount: number;
  beforeRepeatRate: number;
  afterRepeatRate: number;
  observedReductionPct: number;
  implementationDays: number;
  caveatNote: string;
}

export interface SystemAlert {
  id: string;
  alertType:
    | "Increasing Repeat Complaints"
    | "Emerging Geographical Hotspot"
    | "High-Frequency Cluster"
    | "High-Confidence Root Cause"
    | "Overdue Preventive Action"
    | "Post-Intervention Repeat";
  severity: PriorityLevel;
  title: string;
  description: string;
  district: string;
  department: DepartmentName;
  createdAt: string;
  acknowledged: boolean;
}

export interface ImportBatchRecord {
  id: string;
  fileName: string;
  uploadedAt: string;
  uploadedBy: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  errors: string[];
}

export interface PlatformAuditLog {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}

export interface SimilarityThresholds {
  veryHigh: number; // default 0.90
  high: number; // default 0.75
  possible: number; // default 0.60
}
