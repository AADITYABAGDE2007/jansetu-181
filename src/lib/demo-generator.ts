import {
  DepartmentName,
  GrievanceCluster,
  GrievanceRecord,
  ImportBatchRecord,
  MP_DEPARTMENTS,
  MP_DISTRICTS,
  PlatformAuditLog,
  PreventionImpactWindow,
  PreventiveAction,
  PreventiveRecommendation,
  PriorityLevel,
  RootCauseCategory,
  RootCauseFinding,
  SimilarityMatch,
  SystemAlert,
} from "./domain-types";

interface ScenarioTemplate {
  clusterCode: string;
  title: string;
  department: DepartmentName;
  category: string;
  district: string;
  block: string;
  villages: string[];
  templates: string[];
  rootCauseCategory: RootCauseCategory;
  probableRootCause: string;
  confidence: "High" | "Medium" | "Low";
  alternatives: string[];
  missingEvidence: string[];
  verificationSteps: string[];
  recommendationTitle: string;
  responsibleRole: string;
  expectedOutcome: string;
  verificationMethod: string;
  priority: PriorityLevel;
}

const SCENARIOS: ScenarioTemplate[] = [
  {
    clusterCode: "CL-101",
    title: "Village Drinking Water Supply & Main Valve Failure",
    department: "Public Health Engineering",
    category: "Drinking Water Supply",
    district: "Sehore",
    block: "Ichhawar",
    villages: ["Bilkisganj", "Lasudiya", "Kheri", "Dhamanda", "Brijishnagar"],
    templates: [
      "Water supply has not been available in our village for five days.",
      "There is no drinking water in our village for the last week.",
      "Handpump and overhead tank pipeline pressure is zero since 6 days.",
      "गाँव में पिछले 7 दिनों से नल जल योजना का पानी नहीं आ रहा है।",
    ],
    rootCauseCategory: "Infrastructure failure",
    probableRootCause:
      "Main distribution sluice valve failure and pump-motor burnout on the Ichhawar multi-village scheme, compounded by premature ticket closures.",
    confidence: "High",
    alternatives: [
      "Seasonal groundwater depletion in borewell sources",
      "Unscheduled power cuts at pump house feeder",
    ],
    missingEvidence: [
      "Pump house logbook amperage readings for last 14 days",
      "Geo-tagged pressure test at tail-end villages",
    ],
    verificationSteps: [
      "Inspect 200mm sluice valve at Ichhawar overhead tank",
      "Verify tail-end tap pressure across all 5 affected villages",
    ],
    recommendationTitle: "Inspect and repair Ichhawar main distribution valve & pump unit",
    responsibleRole: "Executive Engineer (PHE)",
    expectedOutcome: "Restore daily 2-hour potable supply and reduce repeat water complaints by ~65%",
    verificationMethod: "Geo-tagged tail-end tap pressure reading + Gram Sabha confirmation",
    priority: "Critical",
  },
  {
    clusterCode: "CL-102",
    title: "Social Security Pension Disbursement & Aadhaar Mapping Delay",
    department: "Social Justice",
    category: "Pension Payment Delay",
    district: "Rewa",
    block: "Sirmour",
    villages: ["Baikunthpur", "Dabhaura", "Jawa", "Semariya"],
    templates: [
      "Old age pension has not been credited to bank account for 3 months.",
      "Widow pension payment stopped after e-KYC update in Sirmour block.",
      "बुजुर्ग पेंशन पिछले तीन महीने से खाते में नहीं आई है।",
    ],
    rootCauseCategory: "Fund/payment delay",
    probableRootCause:
      "NPCI Aadhaar-bank mapper rejection following regional bank branch IFSC merger, leaving beneficiaries stuck in silent payment failure.",
    confidence: "High",
    alternatives: [
      "Pending annual life-certificate verification at Janpad level",
      "Incorrect bank account entry during Samagra sync",
    ],
    missingEvidence: [
      "PFMS batch rejection error codes for Sirmour block",
      "Bank branch-wise NPCI seeding failure list",
    ],
    verificationSteps: [
      "Export PFMS rejection log for Sirmour beneficiaries",
      "Run Gram Panchayat camp for Aadhaar-NPCI re-seeding",
    ],
    recommendationTitle: "Conduct Aadhaar-NPCI pension reconciliation camp in Sirmour",
    responsibleRole: "Deputy Director (Social Justice)",
    expectedOutcome: "Clear 3-month pension backlog for affected senior citizens",
    verificationMethod: "PFMS successful credit scroll verification",
    priority: "Critical",
  },
  {
    clusterCode: "CL-103",
    title: "11kV Rural Feeder Overload & Night Voltage Tripping",
    department: "Energy",
    category: "Electricity Interruption",
    district: "Bhopal",
    block: "Kolar",
    villages: ["Danish Kunj", "Bairagarh Chichli", "Gehun Kheda"],
    templates: [
      "Frequent electricity interruption every night between 8 PM and midnight.",
      "Transformer trips daily due to overload and low voltage damages appliances.",
      "रोज रात बिजली कटौती और कम वोल्टेज से परेशानी हो रही है।",
    ],
    rootCauseCategory: "Poor maintenance",
    probableRootCause:
      "DTR capacity saturation (>95% peak load) on Feeder-3; field staff replace blown fuses repeatedly without phase load balancing.",
    confidence: "High",
    alternatives: [
      "Unauthorized agricultural pump load during evening hours",
      "Loose jumper joints on aging 11kV conductor",
    ],
    missingEvidence: [
      "Peak-hour feeder load curve from 33/11kV substation",
      "DTR oil & thermal imaging inspection report",
    ],
    verificationSteps: [
      "Measure peak phase current at Feeder-3 DTR between 20:00–23:00",
      "Check if 250kVA augmentation is sanctioned",
    ],
    recommendationTitle: "Balance phase load and augment Feeder-3 DTR capacity",
    responsibleRole: "Superintending Engineer (DISCOM)",
    expectedOutcome: "Eliminate nightly fuse-tripping outages",
    verificationMethod: "7-day continuous substation voltage log",
    priority: "High",
  },
  {
    clusterCode: "CL-104",
    title: "PoS Biometric Failure & Ration Denial at Fair Price Shops",
    department: "Food and Civil Supplies",
    category: "Ration Distribution",
    district: "Satna",
    block: "Maihar",
    villages: ["Amdara", "Bhadanpur", "Kothi", "Uchehara"],
    templates: [
      "Fingerprint not matching on PoS machine at ration shop, denied monthly grain.",
      "Elderly family members unable to collect PDS ration due to biometric error.",
      "राशन दुकान पर अंगूठा नहीं लगने से अनाज नहीं मिल रहा है।",
    ],
    rootCauseCategory: "Service delivery failure",
    probableRootCause:
      "Worn-out PoS biometric scanners and lack of OTP/iris fallback enforcement at FPS outlets.",
    confidence: "Medium",
    alternatives: [
      "Poor cellular network connectivity in remote FPS locations",
      "Outdated Aadhaar demographic records",
    ],
    missingEvidence: [
      "FPS-wise transaction failure rate from AePDS portal",
      "Device hardware health audit",
    ],
    verificationSteps: [
      "Audit AePDS failure logs for Maihar FPS outlets",
      "Verify availability of iris scanner / nominee OTP override",
    ],
    recommendationTitle: "Deploy iris/OTP override protocol & replace faulty PoS scanners",
    responsibleRole: "District Supply Officer",
    expectedOutcome: "Prevent monthly ration denial for elderly & manual-labor beneficiaries",
    verificationMethod: "Zero biometric-denial complaints in next distribution cycle",
    priority: "High",
  },
  {
    clusterCode: "CL-105",
    title: "Land Mutation (Namantaran) & Khasra Correction Bottleneck",
    department: "Revenue",
    category: "Land Record Correction",
    district: "Gwalior",
    block: "Dabra",
    villages: ["Tekanpur", "Antri", "Pichhore", "Chhimak"],
    templates: [
      "Undisputed land mutation pending for over 45 days at Tehsil office.",
      "Khasra map correction not updated after Patwari inspection.",
      "अविवादित नामांतरण दो महीने से तहसील में लंबित है।",
    ],
    rootCauseCategory: "Administrative delay",
    probableRootCause:
      "Patwari verification backlog in Circle-3 combined with lack of automated SMS status updates, prompting citizens to re-file every 15 days.",
    confidence: "High",
    alternatives: [
      "Missing seller/buyer e-sign documents in RCMS portal",
      "Vacant Patwari circle charge",
    ],
    missingEvidence: [
      "RCMS stage-wise pendency aging report for Dabra Tehsil",
    ],
    verificationSteps: [
      "Review pending RCMS cases >30 days in Circle-3",
      "Check Patwari circle staffing roster",
    ],
    recommendationTitle: "Organize weekly Tehsil RCMS disposal camp for >30-day cases",
    responsibleRole: "Sub-Divisional Magistrate (Revenue)",
    expectedOutcome: "Clear overdue mutation backlog and cut duplicate filings",
    verificationMethod: "RCMS disposal count audit",
    priority: "High",
  },
  {
    clusterCode: "CL-106",
    title: "Post-Matric Scholarship Verification & Bank Disbursement Delay",
    department: "School Education",
    category: "Scholarship Delay",
    district: "Indore",
    block: "Sanwer",
    villages: ["Kshipra", "Mangliya", "Palda"],
    templates: [
      "Scholarship amount not received even after school principal verification.",
      "Student scholarship portal shows pending at district verification stage for 4 months.",
      "छात्रवृत्ति आवेदन सत्यापन के बाद भी राशि खाते में नहीं आई।",
    ],
    rootCauseCategory: "Document verification bottleneck",
    probableRootCause:
      "Batch verification queue stuck between institute nodal officer and district education portal sync.",
    confidence: "Medium",
    alternatives: [
      "Student bank account dormant or DBT disabled",
      "Income certificate expiry mismatch",
    ],
    missingEvidence: [
      "Shiksha Portal batch sync error logs",
    ],
    verificationSteps: [
      "Audit stuck applications at Sanwer BEO level",
    ],
    recommendationTitle: "Clear Sanwer BEO scholarship verification queue via 3-day drive",
    responsibleRole: "District Education Officer",
    expectedOutcome: "Timely scholarship disbursement before exam cycle",
    verificationMethod: "Portal pending count reduced to <5%",
    priority: "Medium",
  },
  {
    clusterCode: "CL-107",
    title: "Urban Storm-Drain Blockage & Irregular Waste Collection",
    department: "Urban Administration",
    category: "Sanitation & Drainage",
    district: "Jabalpur",
    block: "Patan",
    villages: ["Wright Town", "Garha", "Ranjhi"],
    templates: [
      "Main storm drain choked causing sewage overflow on residential street.",
      "Door-to-door garbage collection vehicle has not visited for 5 days.",
    ],
    rootCauseCategory: "Coordination failure",
    probableRootCause:
      "Surface sweeping teams operate without desilting culvert junctions; tipper vehicle route GPS shows skipped lanes.",
    confidence: "Medium",
    alternatives: ["Breakdown of 2 sanitation tipper vehicles in Ward 22"],
    missingEvidence: ["Tipper GPS route compliance log"],
    verificationSteps: ["Inspect culvert junction and review tipper GPS logs"],
    recommendationTitle: "Deploy jetting desilting unit & enforce GPS route audit",
    responsibleRole: "Municipal Health Officer",
    expectedOutcome: "Eliminate sewage backflow and missed waste pickups",
    verificationMethod: "Geo-tagged drain clearance + 7-day GPS route log",
    priority: "High",
  },
  {
    clusterCode: "CL-108",
    title: "Rural Road Culvert Damage & MGNREGA Wage Delay",
    department: "Panchayat and Rural Development",
    category: "Rural Infrastructure & Wages",
    district: "Chhindwara",
    block: "Parasia",
    villages: ["Barkuhi", "Chandameta", "Newton"],
    templates: [
      "MGNREGA labour wages pending for 40 days after muster roll closure.",
      "Approach road culvert washed out making village inaccessible.",
    ],
    rootCauseCategory: "Administrative delay",
    probableRootCause:
      "Delayed FTO (Fund Transfer Order) second-signatory digital approval at Janpad Panchayat.",
    confidence: "Medium",
    alternatives: ["Bank account rejection in NREGASoft"],
    missingEvidence: ["Janpad FTO pending timestamp log"],
    verificationSteps: ["Check FTO signatory pending queue at Parasia Janpad"],
    recommendationTitle: "Enforce 7-day FTO sign-off SLA at Parasia Janpad",
    responsibleRole: "CEO Janpad Panchayat",
    expectedOutcome: "Timely wage credit within 15-day statutory window",
    verificationMethod: "NREGASoft FTO pendency report",
    priority: "Medium",
  },
  {
    clusterCode: "CL-109",
    title: "PHC Essential Medicine Stockout & Doctor Absence",
    department: "Public Health and Family Welfare",
    category: "Primary Healthcare",
    district: "Sagar",
    block: "Khurai",
    villages: ["Bandri", "Malthone", "Naryaoli"],
    templates: [
      "Primary Health Centre lacks basic fever and ORS medicines for 2 weeks.",
      "Medical officer absent during OPD hours causing patients to travel 30 km.",
    ],
    rootCauseCategory: "Staff shortage",
    probableRootCause:
      "Indent submission delay in e-Aushadhi portal and temporary deputation of PHC doctor without roster replacement.",
    confidence: "Medium",
    alternatives: ["District drug warehouse transport delay"],
    missingEvidence: ["e-Aushadhi indent & stock ledger"],
    verificationSteps: ["Verify e-Aushadhi indent status and OPD roster"],
    recommendationTitle: "Automate e-Aushadhi reorder threshold & assign rotational MO",
    responsibleRole: "Chief Medical & Health Officer (CMHO)",
    expectedOutcome: "Continuous OPD coverage and essential drug availability",
    verificationMethod: "Weekly CMHO stock & attendance audit",
    priority: "High",
  },
  {
    clusterCode: "CL-110",
    title: "Fertilizer Stock & Soil Health Card Portal Delay",
    department: "Agriculture",
    category: "Agri Input & Subsidy",
    district: "Ujjain",
    block: "Badnagar",
    villages: ["Ingoriya", "Kharsood", "Runija"],
    templates: [
      "Urea and DAP fertilizer unavailable at cooperative society during sowing peak.",
      "PM-KISAN / crop insurance e-KYC verification pending at block office.",
    ],
    rootCauseCategory: "Coordination failure",
    probableRootCause:
      "Mismatch between cooperative society indent timing and district rake allocation schedule.",
    confidence: "Low",
    alternatives: ["Hoarding by private dealers", "Portal server timeout during peak hours"],
    missingEvidence: ["Society-wise POS stock vs allocation register"],
    verificationSteps: ["Reconcile Markfed rake dispatch with Badnagar society receipts"],
    recommendationTitle: "Pre-position buffer fertilizer stock at Badnagar society",
    responsibleRole: "Deputy Director (Agriculture)",
    expectedOutcome: "Prevent sowing-window queues and repeat complaints",
    verificationMethod: "Daily POS stock dashboard check",
    priority: "Medium",
  },
];

// Deterministic PRNG so demo data is reproducible & fast
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface GeneratedDemoDataset {
  grievances: GrievanceRecord[];
  clusters: GrievanceCluster[];
  similarityMatches: SimilarityMatch[];
  rootCauses: RootCauseFinding[];
  recommendations: PreventiveRecommendation[];
  actions: PreventiveAction[];
  impactWindows: PreventionImpactWindow[];
  alerts: SystemAlert[];
  importBatches: ImportBatchRecord[];
  auditLogs: PlatformAuditLog[];
}

export function generateDemoDataset(): GeneratedDemoDataset {
  const rand = mulberry32(1812026);
  const grievances: GrievanceRecord[] = [];
  const clusters: GrievanceCluster[] = [];
  const rootCauses: RootCauseFinding[] = [];
  const recommendations: PreventiveRecommendation[] = [];
  const actions: PreventiveAction[] = [];
  const similarityMatches: SimilarityMatch[] = [];

  const statuses: GrievanceRecord["status"][] = [
    "Open",
    "In Progress",
    "Closed - Unverified",
    "Reopened",
    "Resolved",
  ];

  const baseDate = new Date("2026-11-30T12:00:00+05:30").getTime();
  let gCounter = 1001;

  // 1. Generate 1,100 clustered recurring grievances across the 10 scenarios
  SCENARIOS.forEach((sc, sIdx) => {
    const count = sIdx < 4 ? 135 : 95; // ~1,110 clustered grievances
    const clusterId = `CLU-${101 + sIdx}`;
    let repeatCount = 0;
    let firstTs = baseDate;
    let latestTs = 0;

    for (let i = 0; i < count; i++) {
      const daysAgo = Math.floor(rand() * 75);
      const ts = baseDate - daysAgo * 86400000 - Math.floor(rand() * 43200000);
      if (ts < firstTs) firstTs = ts;
      if (ts > latestTs) latestTs = ts;

      const isRepeat = rand() < 0.56;
      if (isRepeat) repeatCount++;
      const status = isRepeat
        ? rand() < 0.45
          ? "Reopened"
          : rand() < 0.7
          ? "Closed - Unverified"
          : "Open"
        : statuses[Math.floor(rand() * statuses.length)];

      const village = sc.villages[i % sc.villages.length];
      const tpl = sc.templates[i % sc.templates.length];
      const simScore = Number((0.72 + rand() * 0.25).toFixed(2));
      const piiMasked = rand() < 0.35 ? 1 + Math.floor(rand() * 2) : 0;

      const record: GrievanceRecord = {
        id: `GRV-${gCounter}`,
        grievanceCode: `DEMO-181-${sc.district.slice(0, 3).toUpperCase()}-${gCounter}`,
        maskedDescription:
          piiMasked > 0
            ? `${tpl} (Village: ${village}, Citizen: [NAME_MASKED], Phone: [PHONE_MASKED])`
            : `${tpl} (Village: ${village})`,
        department: sc.department,
        category: sc.category,
        district: sc.district,
        block: sc.block,
        village,
        submissionDate: new Date(ts).toISOString(),
        status,
        priority: sc.priority,
        isRepeat,
        reopenCount: isRepeat ? 1 + Math.floor(rand() * 3) : 0,
        repeatGroupId: sc.clusterCode,
        similarityScore: simScore,
        piiMaskedCount: piiMasked,
        isDemo: true,
      };
      grievances.push(record);
      gCounter++;
    }

    clusters.push({
      id: clusterId,
      clusterCode: sc.clusterCode,
      title: sc.title,
      department: sc.department,
      district: sc.district,
      block: sc.block,
      villages: sc.villages,
      category: sc.category,
      grievanceCount: count,
      repeatCount,
      firstOccurrence: new Date(firstTs).toISOString(),
      latestOccurrence: new Date(latestTs).toISOString(),
      recurrenceFrequency: `${Math.round(count / 10)} complaints / week`,
      avgSimilarity: 0.86,
    });

    const rcId = `RC-${101 + sIdx}`;
    rootCauses.push({
      id: rcId,
      clusterId,
      clusterCode: sc.clusterCode,
      probableRootCause: sc.probableRootCause,
      rootCauseCategory: sc.rootCauseCategory,
      supportingEvidence: [
        `${count} complaints across ${sc.villages.length} villages in ${sc.block} block`,
        `${Math.round((repeatCount / count) * 100)}% repeat/reopen rate over 75 days`,
        `Recurring keywords matched with ${(0.84 + (sIdx % 3) * 0.04).toFixed(2)} cluster cohesion`,
      ],
      relatedGrievanceCount: count,
      affectedLocations: sc.villages.map((v) => `${v} (${sc.block}, ${sc.district})`),
      department: sc.department,
      district: sc.district,
      confidenceLevel: sc.confidence,
      alternativeExplanations: sc.alternatives,
      missingEvidence: sc.missingEvidence,
      verificationSteps: sc.verificationSteps,
      verificationStatus:
        sIdx === 0
          ? "verified"
          : sIdx === 4
          ? "verified"
          : sIdx === 1
          ? "modified"
          : "unverified",
      officerNotes:
        sIdx === 0
          ? "Confirmed during field visit at Ichhawar overhead tank."
          : undefined,
      verifiedBy: sIdx === 0 || sIdx === 4 ? "Er. Sunita Verma" : undefined,
      updatedAt: new Date(baseDate - sIdx * 86400000).toISOString(),
    });

    const recId = `REC-${101 + sIdx}`;
    recommendations.push({
      id: recId,
      rootCauseId: rcId,
      title: sc.recommendationTitle,
      relatedRootCause: sc.probableRootCause,
      department: sc.department,
      responsibleRole: sc.responsibleRole,
      affectedArea: `${sc.block} Block, ${sc.district} (${sc.villages.length} villages)`,
      priority: sc.priority,
      priorityScore: sc.priority === "Critical" ? 94 - sIdx : 78 - sIdx,
      expectedOutcome: sc.expectedOutcome,
      supportingEvidence: `${count} linked grievances · ${repeatCount} repeats`,
      suggestedDeadline: "2026-12-10",
      verificationMethod: sc.verificationMethod,
      status: sIdx < 6 ? "converted_to_action" : "proposed",
    });

    if (sIdx < 6) {
      const actionStatuses: PreventiveAction["status"][] = [
        "Completed",
        "In Progress",
        "Accepted",
        "Under Verification",
        "Completed",
        "Overdue",
      ];
      const st = actionStatuses[sIdx];
      actions.push({
        id: `ACT-${101 + sIdx}`,
        recommendationId: recId,
        title: sc.recommendationTitle,
        department: sc.department,
        district: sc.district,
        assignedTeam: `${sc.responsibleRole} · Field Unit ${sIdx + 1}`,
        deadline: sIdx === 5 ? "2026-11-25" : "2026-12-08",
        status: st,
        actionDescription: sc.verificationSteps.join("; "),
        evidenceNote:
          st === "Completed"
            ? "Field inspection photo and verification sign-off uploaded."
            : undefined,
        updates: [
          {
            timestamp: new Date(baseDate - 4 * 86400000).toISOString(),
            actor: sc.responsibleRole,
            status: "Accepted",
            note: "Recommendation accepted and field team assigned.",
          },
          {
            timestamp: new Date(baseDate - 86400000).toISOString(),
            actor: sc.responsibleRole,
            status: st,
            note:
              st === "Completed"
                ? "Preventive fix completed and verified on site."
                : `Current stage: ${st}.`,
          },
        ],
      });
    }
  });

  // 2. Add 450 diverse single/non-clustered background grievances -> Total = 1,560!
  const generalCategories = [
    "Water Quality",
    "Billing Dispute",
    "Road Repair",
    "Birth/Caste Certificate",
    "Streetlight Fault",
    "Drainage Cleaning",
  ];
  for (let j = 0; j < 450; j++) {
    const dept = MP_DEPARTMENTS[j % MP_DEPARTMENTS.length];
    const dist = MP_DISTRICTS[j % MP_DISTRICTS.length];
    const block = dist.blocks[j % dist.blocks.length];
    const daysAgo = Math.floor(rand() * 90);
    const ts = baseDate - daysAgo * 86400000;
    const isRepeat = rand() < 0.14;

    grievances.push({
      id: `GRV-${gCounter}`,
      grievanceCode: `DEMO-181-${dist.name.slice(0, 3).toUpperCase()}-${gCounter}`,
      maskedDescription: `Citizen reported ${generalCategories[j % generalCategories.length].toLowerCase()} issue in ${block} block, ${dist.name}.`,
      department: dept,
      category: generalCategories[j % generalCategories.length],
      district: dist.name,
      block,
      village: `${block} Ward ${(j % 18) + 1}`,
      submissionDate: new Date(ts).toISOString(),
      status: isRepeat ? "Reopened" : rand() < 0.6 ? "Resolved" : "Open",
      priority: rand() < 0.15 ? "High" : rand() < 0.5 ? "Medium" : "Low",
      isRepeat,
      reopenCount: isRepeat ? 1 : 0,
      repeatGroupId: "UNCLUSTERED",
      similarityScore: Number((0.25 + rand() * 0.34).toFixed(2)),
      piiMaskedCount: rand() < 0.2 ? 1 : 0,
      isDemo: true,
    });
    gCounter++;
  }

  // Sort newest first
  grievances.sort(
    (a, b) =>
      new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime()
  );

  // 3. Generate realistic similarity match pairs for the Repeat Detection Engine
  SCENARIOS.slice(0, 8).forEach((sc, idx) => {
    const groupTickets = grievances.filter((g) => g.repeatGroupId === sc.clusterCode);
    if (groupTickets.length >= 2) {
      const score = idx < 3 ? 0.93 - idx * 0.01 : idx < 6 ? 0.84 - (idx - 3) * 0.02 : 0.69;
      similarityMatches.push({
        id: `SIM-${101 + idx}`,
        sourceId: groupTickets[0].id,
        sourceCode: groupTickets[0].grievanceCode,
        sourceText: groupTickets[0].maskedDescription,
        targetId: groupTickets[1].id,
        targetCode: groupTickets[1].grievanceCode,
        targetText: groupTickets[1].maskedDescription,
        department: sc.department,
        district: sc.district,
        category: sc.category,
        similarityScore: score,
        band:
          score >= 0.9
            ? "Very High (0.90–1.00)"
            : score >= 0.75
            ? "High (0.75–0.89)"
            : "Possible (0.60–0.74)",
        reasons: [
          `TF-IDF cosine similarity ${(score * 100).toFixed(0)}%`,
          `Same department (${sc.department})`,
          `Same block (${sc.block}, ${sc.district})`,
        ],
        analystStatus: idx === 0 ? "confirmed" : "pending",
      });
    }
  });

  // 4. Comparable-window Prevention Impact Analytics
  const impactWindows: PreventionImpactWindow[] = [
    {
      id: "IMP-01",
      interventionTitle: "Ichhawar Main Distribution Valve & Pump Repair",
      department: "Public Health Engineering",
      district: "Sehore",
      affectedLocations: "5 villages (Ichhawar Block)",
      before30dCount: 50,
      after30dCount: 18,
      beforeRepeatRate: 62,
      afterRepeatRate: 21,
      observedReductionPct: 64,
      implementationDays: 6,
      caveatNote:
        "Observed reduction across comparable 30-day windows; seasonal rainfall may also contribute.",
    },
    {
      id: "IMP-02",
      interventionTitle: "Dabra Tehsil RCMS Weekly Mutation Disposal Camp",
      department: "Revenue",
      district: "Gwalior",
      affectedLocations: "Circle-3 (Dabra Tehsil)",
      before30dCount: 38,
      after30dCount: 15,
      beforeRepeatRate: 51,
      afterRepeatRate: 19,
      observedReductionPct: 61,
      implementationDays: 9,
      caveatNote:
        "Observed reduction in repeat filings; adjusted for total monthly portal volume.",
    },
    {
      id: "IMP-03",
      interventionTitle: "Feeder-3 Load Balancing & Phase Stabilization",
      department: "Energy",
      district: "Bhopal",
      affectedLocations: "Kolar Ward 80–83",
      before30dCount: 44,
      after30dCount: 19,
      beforeRepeatRate: 54,
      afterRepeatRate: 23,
      observedReductionPct: 57,
      implementationDays: 5,
      caveatNote:
        "Observed reduction in evening tripping complaints; night temperature drop noted.",
    },
  ];

  // 5. System Alerts
  const alerts: SystemAlert[] = [
    {
      id: "ALT-01",
      alertType: "High-Frequency Cluster",
      severity: "Critical",
      title: "135 Recurring Water Supply Complaints in Ichhawar Block",
      description:
        "5 villages in Sehore district show 56%+ repeat rate over 45 days.",
      district: "Sehore",
      department: "Public Health Engineering",
      createdAt: new Date(baseDate - 3600000).toISOString(),
      acknowledged: false,
    },
    {
      id: "ALT-02",
      alertType: "Increasing Repeat Complaints",
      severity: "Critical",
      title: "Pension Disbursement Failures Spiking in Sirmour",
      description: "NPCI Aadhaar mapper rejections affecting senior citizens.",
      district: "Rewa",
      department: "Social Justice",
      createdAt: new Date(baseDate - 7200000).toISOString(),
      acknowledged: false,
    },
    {
      id: "ALT-03",
      alertType: "Overdue Preventive Action",
      severity: "High",
      title: "Sanwer Scholarship Verification Drive Past Deadline",
      description: "Action ACT-106 overdue since 2026-11-25.",
      district: "Indore",
      department: "School Education",
      createdAt: new Date(baseDate - 14400000).toISOString(),
      acknowledged: false,
    },
    {
      id: "ALT-04",
      alertType: "Emerging Geographical Hotspot",
      severity: "High",
      title: "PoS Biometric Denials Clustering in Maihar Block",
      description: "Multiple FPS outlets reporting scanner mismatch errors.",
      district: "Satna",
      department: "Food and Civil Supplies",
      createdAt: new Date(baseDate - 28800000).toISOString(),
      acknowledged: true,
    },
  ];

  const importBatches: ImportBatchRecord[] = [
    {
      id: "BAT-001",
      fileName: "demo_mp_181_pilot_seed.csv",
      uploadedAt: new Date(baseDate - 86400000).toISOString(),
      uploadedBy: "Priya Deshmukh (Data Analyst)",
      totalRows: 1560,
      validRows: 1560,
      invalidRows: 0,
      duplicateRows: 412,
      errors: [],
    },
  ];

  const auditLogs: PlatformAuditLog[] = [
    {
      id: "LOG-01",
      timestamp: new Date(baseDate - 1800000).toISOString(),
      actorEmail: "phe.officer@mp.demo.gov.in",
      actorRole: "Department Officer",
      action: "ROOT_CAUSE_VERIFIED",
      entityType: "root_cause",
      entityId: "RC-101",
      details: "Verified Ichhawar main distribution valve failure hypothesis.",
    },
    {
      id: "LOG-02",
      timestamp: new Date(baseDate - 5400000).toISOString(),
      actorEmail: "analyst.181@mp.demo.gov.in",
      actorRole: "Data Analyst",
      action: "SIMILARITY_MATCH_CONFIRMED",
      entityType: "similarity_match",
      entityId: "SIM-101",
      details: "Confirmed semantic match (0.93) in Sehore PHE water cluster.",
    },
    {
      id: "LOG-03",
      timestamp: new Date(baseDate - 86400000).toISOString(),
      actorEmail: "system@jansetu.demo",
      actorRole: "System",
      action: "DEMO_DATASET_SEEDED",
      entityType: "import_batch",
      entityId: "BAT-001",
      details: "Seeded 1,560 synthetic DEMO DATA grievances across 10 departments.",
    },
  ];

  return {
    grievances,
    clusters,
    similarityMatches,
    rootCauses,
    recommendations,
    actions,
    impactWindows,
    alerts,
    importBatches,
    auditLogs,
  };
}
