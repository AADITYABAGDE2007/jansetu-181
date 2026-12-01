import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CopyCheck,
  MapPin,
  ShieldCheck,
  TrendingDown,
  ClipboardCheck,
  CheckCircle2,
} from "lucide-react";

const CAPABILITIES = [
  {
    icon: CopyCheck,
    title: "Repeat Grievance Detection",
    desc: "TF-IDF, cosine similarity, and spatial-temporal matching detect exact, near-duplicate, and recurring complaints without auto-merging.",
  },
  {
    icon: BrainCircuit,
    title: "Root-Cause Intelligence",
    desc: "Synthesizes recurring clusters into probable root causes with supporting evidence, alternative explanations, and officer verification.",
  },
  {
    icon: MapPin,
    title: "Madhya Pradesh Geo-Radar",
    desc: "Interactive district and block hotspot mapping across 10 line departments to pinpoint chronic service-delivery failures.",
  },
  {
    icon: ClipboardCheck,
    title: "Preventive Action Tracker",
    desc: "Converts verified root causes into prioritized officer recommendations, team assignments, SLAs, and completion evidence.",
  },
  {
    icon: TrendingDown,
    title: "Prevention Impact Analytics",
    desc: "Compares pre- and post-intervention 30-day windows to measure whether ground fixes actually reduced repeat complaints.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy & Advisory Guardrails",
    desc: "Masks citizen PII from analytics, records all human decisions in immutable audit logs, and never auto-closes complaints.",
  },
];

const STEPS = [
  "Ingest de-identified CM Helpline 181 CSV exports or API batches with staged validation.",
  "Detect semantic duplicates and spatial-temporal repeat clusters across blocks and villages.",
  "Identify probable service-delivery root causes with confidence levels and verification steps.",
  "Recommend, assign, and track preventive interventions, then measure repeat-rate reduction.",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F172A] text-white font-bold text-sm">
              JS
            </span>
            <div>
              <span className="text-base font-bold text-[#0F172A]">
                JanSetu AI
              </span>
              <span className="hidden sm:inline text-xs text-slate-500 ml-2">
                Madhya Pradesh Grievance Intelligence
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Officer Login
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold"
            >
              Open Demo Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-white border-b border-slate-200 py-16 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <span>Public Service Management · CM Helpline 181 · Demo Mode</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.1]">
              From Grievance Resolution to{" "}
              <span className="text-[#1E3A8A]">Grievance Prevention</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              JanSetu AI transforms raw citizen grievance data across Madhya
              Pradesh into actionable root-cause intelligence—helping line
              departments stop recurring water, pension, electricity, ration,
              scholarship, and land-record failures.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white px-6 py-3.5 text-sm font-semibold shadow-sm"
              >
                Launch Demo Dashboard (1,560 Records)
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 px-6 py-3.5 text-sm font-semibold"
              >
                Role-Based Officer Login
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Problem Statement
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Ticket-by-ticket complaint routing measures how fast individual
              tickets are closed—not whether citizens stop facing the same
              problem. Without cluster-level root-cause intelligence, villages
              and wards repeatedly file the same complaints for months.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                <div className="text-2xl font-extrabold text-[#0F172A]">1,560</div>
                <div className="text-xs text-slate-500">Synthetic Demo Grievances</div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                <div className="text-2xl font-extrabold text-[#0D9488]">10 Depts</div>
                <div className="text-xs text-slate-500">12 MP Districts Covered</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Platform Capabilities
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Built for State Administrators, Department Officers, District
            Officers, and Data Analysts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="text-base font-bold text-[#0F172A]">
                  {cap.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works + Key Benefits */}
      <section className="bg-white border-t border-b border-slate-200 py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-[#0F172A]">How It Works</h2>
            <div className="space-y-4">
              {STEPS.map((s, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-white text-xs font-bold">
                    {i + 1}
                  </span>
                  <p className="text-sm text-slate-700 pt-1">{s}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-[#0F172A]">Key Benefits</h2>
            <div className="space-y-3">
              {[
                "Reduces chronic repeat complaints by fixing systemic bottlenecks",
                "Highlights unverified/premature ticket closures across blocks",
                "Provides explainable evidence & alternative hypotheses (no black-box AI)",
                "Supports Local Demo Mode with zero external paid API keys",
              ].map((b) => (
                <div
                  key={b}
                  className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-sm text-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 sm:px-6 text-center text-xs text-slate-500">
        JanSetu AI · Madhya Pradesh Grievance Root-Cause Intelligence Platform ·
        Synthetic Demo Environment (Not Official CM Helpline 181 Data)
      </footer>
    </div>
  );
}
