import { DepartmentName } from "./domain-types";

export interface ServiceStandardRule {
  department: DepartmentName;
  actReference: string;
  slaHours: number;
  closureVerificationRule: string;
}

export const MP_SERVICE_STANDARDS: Record<DepartmentName, ServiceStandardRule> = {
  "Public Health Engineering": {
    department: "Public Health Engineering",
    actReference: "MP PSG Act 2010 · PHE-2.1",
    slaHours: 24,
    closureVerificationRule: "Requires tail-end tap pressure reading or water quality OT test",
  },
  "Social Justice": {
    department: "Social Justice",
    actReference: "MP PSG Act 2010 · SJ-1.4",
    slaHours: 360,
    closureVerificationRule: "Requires PFMS credit scroll reference number",
  },
  Energy: {
    department: "Energy",
    actReference: "MPERC Supply Code · Clause 6.4",
    slaHours: 4,
    closureVerificationRule: "Requires feeder load check / transformer voltage log",
  },
  "Food and Civil Supplies": {
    department: "Food and Civil Supplies",
    actReference: "NFSA MP Rules · PDS-1.3",
    slaHours: 48,
    closureVerificationRule: "Requires AePDS transaction or OTP/iris override receipt",
  },
  Revenue: {
    department: "Revenue",
    actReference: "MP PSG Act 2010 · REV-1.1",
    slaHours: 720,
    closureVerificationRule: "Requires RCMS order upload & Patwari verification",
  },
  "School Education": {
    department: "School Education",
    actReference: "MP Shiksha Portal SLA · EDU-3.2",
    slaHours: 360,
    closureVerificationRule: "Requires BEO verification approval ID",
  },
  "Urban Administration": {
    department: "Urban Administration",
    actReference: "Swachh MP Urban SLA · ULB-4.2",
    slaHours: 48,
    closureVerificationRule: "Requires geo-tagged site clearance photo",
  },
  "Panchayat and Rural Development": {
    department: "Panchayat and Rural Development",
    actReference: "MGNREGA MP SLA · PRD-2.1",
    slaHours: 360,
    closureVerificationRule: "Requires FTO second-signatory digital approval",
  },
  "Public Health and Family Welfare": {
    department: "Public Health and Family Welfare",
    actReference: "MP Clinical Standards · HFW-1.2",
    slaHours: 24,
    closureVerificationRule: "Requires e-Aushadhi stock indent or MO roster update",
  },
  Agriculture: {
    department: "Agriculture",
    actReference: "MP Agri Input SLA · AGR-1.1",
    slaHours: 72,
    closureVerificationRule: "Requires Markfed POS stock confirmation",
  },
};

export function evaluateResolutionQuality(
  department: DepartmentName,
  status: string,
  reopenCount: number,
  submissionDateIso: string
): { slaBreached: boolean; prematureClosureRisk: boolean; actReference: string } {
  const rule = MP_SERVICE_STANDARDS[department];
  const ageHours =
    (Date.now() - new Date(submissionDateIso).getTime()) / (1000 * 60 * 60);
  const slaBreached = status !== "Resolved" && ageHours > rule.slaHours;
  const prematureClosureRisk =
    status === "Closed - Unverified" || reopenCount >= 1;

  return {
    slaBreached,
    prematureClosureRisk,
    actReference: rule.actReference,
  };
}
