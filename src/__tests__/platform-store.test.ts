import { describe, it, expect, beforeEach } from "vitest";
import {
  createActionFromRecommendation,
  getOverviewAnalytics,
  getPlatformState,
  resetDemoData,
  stagedCsvImport,
  updateActionStatus,
  verifyRootCause,
} from "@/lib/platform-store";

describe("platform-store", () => {
  beforeEach(() => {
    resetDemoData();
  });

  it("seeds at least 1,500 synthetic DEMO DATA grievances across 10 departments", () => {
    const state = getPlatformState();
    expect(state.grievances.length).toBeGreaterThanOrEqual(1500);
    expect(state.clusters.length).toBe(10);
    expect(state.rootCauses.length).toBe(10);
    expect(state.grievances.every((g) => g.isDemo === true)).toBe(true);
  });

  it("filters overview analytics by department and district", () => {
    const all = getOverviewAnalytics();
    const filtered = getOverviewAnalytics({
      department: "Public Health Engineering",
      district: "Sehore",
    });
    expect(filtered.kpis.totalGrievances).toBeGreaterThan(0);
    expect(filtered.kpis.totalGrievances).toBeLessThan(all.kpis.totalGrievances);
  });

  it("performs staged CSV import with validation and duplicate flagging", () => {
    const batch = stagedCsvImport("test_batch.csv", "Data Analyst", [
      {
        description: "Water supply has not been available in our village for five days. 9826012345",
        department: "Public Health Engineering",
        district: "Sehore",
        block: "Ichhawar",
        category: "Drinking Water Supply",
        submissionDate: "2026-11-29",
      },
      {
        description: "bad",
        district: "NonExistentDistrict",
        submissionDate: "invalid-date",
      },
    ]);
    expect(batch.validRows).toBe(1);
    expect(batch.invalidRows).toBe(1);
    expect(batch.errors.length).toBe(1);
    expect(batch.duplicateRows).toBe(1);
  });

  it("verifies root causes and updates preventive action lifecycle", () => {
    const verified = verifyRootCause(
      "RC-102",
      "verified",
      "Confirmed via PFMS log",
      "officer@mp.demo.gov.in"
    );
    expect(verified?.verificationStatus).toBe("verified");

    const act = createActionFromRecommendation(
      "REC-107",
      "Municipal Field Team",
      "2026-12-20",
      "officer@mp.demo.gov.in"
    );
    expect(act).not.toBeNull();

    const updated = updateActionStatus(
      act!.id,
      "Completed",
      "Drain cleared and verified",
      "officer@mp.demo.gov.in",
      "Geo-tagged photo #99"
    );
    expect(updated?.status).toBe("Completed");
    expect(updated?.evidenceNote).toBe("Geo-tagged photo #99");
  });
});
