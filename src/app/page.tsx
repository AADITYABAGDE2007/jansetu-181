import Link from "next/link";
import { ArrowRight, Check, Lock } from "lucide-react";

const WORKFLOW_STAGES = [
  {
    step: "01",
    title: "De-Identified Ingestion",
    detail:
      "Authorised CSV exports or CM Helpline 181 webhooks are validated and scrubbed of phone numbers, Aadhaar, PAN, and names before storage.",
  },
  {
    step: "02",
    title: "Repeat & Spatial Clustering",
    detail:
      "TF-IDF cosine similarity and block-level grouping surface recurring water, pension, power, ration, and land-record bottlenecks.",
  },
  {
    step: "03",
    title: "Explainable Root Causes",
    detail:
      "Each cluster outputs supporting evidence, alternative explanations, missing data, and verification steps—never a black-box score.",
  },
  {
    step: "04",
    title: "Verified Prevention Impact",
    detail:
      "Officers assign actions, upload field evidence, and compare 30-day before/after windows to confirm repeat complaints actually fell.",
  },
];

const SAMPLE_CLUSTERS = [
  {
    code: "CL-101",
    area: "Ichhawar, Sehore",
    dept: "Public Health Engineering",
    issue: "Main distribution sluice valve failure across 5 villages",
    tickets: "135",
    repeat: "56%",
    status: "Verified",
  },
  {
    code: "CL-102",
    area: "Sirmour, Rewa",
    dept: "Social Justice",
    issue: "NPCI Aadhaar-bank mapper rejection delaying old-age pension",
    tickets: "135",
    repeat: "58%",
    status: "Modified",
  },
  {
    code: "CL-103",
    area: "Kolar, Bhopal",
    dept: "Energy",
    issue: "11kV Feeder-3 overload causing nightly voltage tripping",
    tickets: "135",
    repeat: "54%",
    status: "Pending Review",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A] flex flex-col">
      {/* Minimal Crisp Top Bar (Stripe / Linear style) */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-6 w-6 rounded bg-[#0F172A] text-white text-[11px] font-bold flex items-center justify-center">
              JS
            </span>
            <span className="text-sm font-semibold tracking-tight">
              JanSetu AI
            </span>
            <span className="hidden sm:inline-block text-xs text-slate-400 border-l border-slate-200 pl-2.5">
              Madhya Pradesh · Public Service Management
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-medium text-slate-600 hover:text-[#0F172A] px-2.5 py-1.5"
            >
              Officer Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-1.5 text-xs font-medium transition-colors"
            >
              Open Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero + Live Operational Table Preview */}
      <section className="mx-auto max-w-6xl w-full px-4 sm:px-6 pt-16 pb-20 border-b border-slate-200">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
            <Lock className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>CM Helpline 181 Analytics Layer · Synthetic Demo Mode</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#0F172A] leading-[1.08]">
            From Grievance Resolution to Grievance Prevention.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            Ticket-level routing only measures how fast complaints are closed.
            JanSetu AI uncovers recurring service-delivery failures across
            districts, tracks premature closures, and verifies whether officer
            interventions actually stop repeat complaints.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-md bg-[#0F172A] hover:bg-slate-800 text-white px-5 py-2.5 text-sm font-medium transition-colors"
            >
              Launch Demo Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 hover:border-slate-400 text-slate-700 px-5 py-2.5 text-sm font-medium transition-colors"
            >
              Sign In with Officer Role
            </Link>
          </div>
        </div>

        {/* Real Product Table Preview (no generic AI floating boxes) */}
        <div className="mt-14 rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0F172A]">
              Live Root-Cause Queue (Sample from 1,560 Synthetic Records)
            </span>
            <span className="text-slate-500 tabular-nums">
              10 Departments · 12 Districts · DEMO DATA
            </span>
          </div>
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 bg-slate-50/70">
                <tr>
                  <th className="py-2.5 px-5 font-medium">Cluster</th>
                  <th className="py-2.5 px-4 font-medium">Department &amp; Area</th>
                  <th className="py-2.5 px-4 font-medium">Probable Root Cause</th>
                  <th className="py-2.5 px-4 font-medium text-right">Tickets</th>
                  <th className="py-2.5 px-4 font-medium text-right">Repeat</th>
                  <th className="py-2.5 px-5 font-medium text-right">Officer Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_CLUSTERS.map((row) => (
                  <tr key={row.code} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5 font-semibold text-[#1E3A8A] tabular-nums">
                      {row.code}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#0F172A]">{row.dept}</div>
                      <div className="text-slate-500">{row.area}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-sm">
                      {row.issue}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold tabular-nums">
                      {row.tickets}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-rose-600 tabular-nums">
                      {row.repeat}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Hairline 4-Column Workflow Grid (Linear / Vercel style) */}
      <section className="mx-auto max-w-6xl w-full px-4 sm:px-6 py-16 border-b border-slate-200">
        <div className="mb-10">
          <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
            How the Prevention Pipeline Works
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Every analytical step is transparent, auditable, and controlled by department officers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
          {WORKFLOW_STAGES.map((item) => (
            <div key={item.step} className="p-6 bg-white space-y-2.5">
              <div className="text-xs font-semibold text-[#2563EB] tabular-nums">
                {item.step}
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Governance & Benefits Split */}
      <section className="mx-auto max-w-6xl w-full px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            Built for Departmental Accountability
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Designed around role-based views for State Administrators,
            Department Officers, District Collectors, and Data Analysts.
          </p>
        </div>
        <ul className="space-y-2.5 text-sm text-slate-700">
          {[
            "Citizen PII masked before analytical processing",
            "No automated rejection, closure, or punitive action",
            "Comparable 30-day before/after intervention tracking",
            "Works standalone in Local Demo Mode or with Supabase + FastAPI",
          ].map((b) => (
            <li key={b} className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-auto border-t border-slate-200 py-6 px-4 sm:px-6 text-center text-xs text-slate-500">
        JanSetu AI · Madhya Pradesh Grievance Root-Cause Intelligence Platform ·
        Synthetic Demo Environment
      </footer>
    </div>
  );
}
