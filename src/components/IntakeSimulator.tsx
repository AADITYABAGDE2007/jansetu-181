"use client";

import { useState } from "react";
import {
  Mic,
  MicOff,
  Shield,
  Sparkles,
  Send,
  CheckCircle2,
  Upload,
  FileSpreadsheet,
} from "lucide-react";
import { DistrictName } from "@/lib/types";
import { ClassificationOutput } from "@/lib/nlp-engine";
import { RedactionResult } from "@/lib/pii-redactor";

interface IntakeSimulatorProps {
  onSubmitted: (updatedDashboard: unknown) => void;
}

const SAMPLE_PROMPTS: Array<{ label: string; district: DistrictName; text: string }> = [
  {
    label: "Hindi + PII (Indore Water)",
    district: "Indore",
    text: "मेरा नाम राजेश शर्मा है, फोन 9826012345। वार्ड 14 में सुबह 10 मिनट बहुत कम प्रेशर से पानी आ रहा है, दो बार शिकायत बिना ठीक किए बंद कर दी।",
  },
  {
    label: "Hinglish (Bhopal Power)",
    district: "Bhopal",
    text: "Kolar Ward 81 me roz raat 9 baje transformer trip ho jata hai aur voltage kam rehta hai. Lineman sirf fuse jod ke ticket close kar dete hain.",
  },
  {
    label: "English + Aadhaar (Rewa Ration)",
    district: "Rewa",
    text: "My Aadhaar 4512 8890 1234 is linked yet PoS biometric fails at Sirmour FPS-114 and elderly citizens are denied ration without OTP fallback.",
  },
];

const SAMPLE_BATCH_ROWS = [
  {
    text: "वार्ड 14 में आज फिर सुबह पानी का प्रेशर बहुत कम था, मेरा फोन 9826012345।",
    district: "Indore",
    reopenCount: 2,
    prematureClosure: true,
  },
  {
    text: "Kolar Road Ward 82 transformer tripped 3 times last night, ticket closed without load check.",
    district: "Bhopal",
    reopenCount: 1,
    prematureClosure: true,
  },
  {
    text: "Wright Town Ward 22 storm drain overflowing onto main road near hospital.",
    district: "Jabalpur",
    reopenCount: 1,
    prematureClosure: false,
  },
  {
    text: "सिरमौर राशन दुकान 114 पर अंगूठा मैच नहीं हो रहा, राशन नहीं मिला।",
    district: "Rewa",
    reopenCount: 2,
    prematureClosure: false,
  },
  {
    text: "Morar Ward 19 tap water is yellowish and smells like sewage since yesterday.",
    district: "Gwalior",
    reopenCount: 1,
    prematureClosure: true,
  },
];

export function IntakeSimulator({ onSubmitted }: IntakeSimulatorProps) {
  const [tab, setTab] = useState<"single" | "batch">("single");
  const [text, setText] = useState(SAMPLE_PROMPTS[0].text);
  const [district, setDistrict] = useState<DistrictName>("Indore");
  const [isRepeat, setIsRepeat] = useState(true);
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    redaction: RedactionResult;
    classification: ClassificationOutput;
    ticketCode: string;
  } | null>(null);
  const [batchResult, setBatchResult] = useState<{
    processedCount: number;
    duplicatesLinked: number;
    newClustersCreated: number;
    totalPiiRedacted: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVoiceInput = () => {
    if (!voiceConsent) return;
    const SpeechRecognition =
      (
        window as unknown as {
          SpeechRecognition?: new () => unknown;
          webkitSpeechRecognition?: new () => unknown;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech-to-text requires Chrome or Edge browser support.");
      return;
    }

    const recognition = new SpeechRecognition() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = "hi-IN";
    recognition.interimResults = false;
    setListening(true);
    setError(null);

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleSubmitSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setBatchResult(null);
    try {
      const res = await fetch("/api/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          district,
          isRepeat,
          consentAudioUsed: voiceConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Submission failed.");
      } else {
        setResult({
          redaction: data.redaction,
          classification: data.classification,
          ticketCode: data.grievance.ticketCode,
        });
        onSubmitted(data.updatedDashboard);
      }
    } catch {
      setError("Network error while analyzing grievance.");
    } finally {
      setLoading(false);
    }
  };

  const runBatchUpload = async (
    rows: Array<{
      text: string;
      district?: string;
      reopenCount?: number;
      prematureClosure?: boolean;
    }>
  ) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/grievances/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Batch processing failed.");
      } else {
        setBatchResult(data.summary);
        onSubmitted(data.updatedDashboard);
      }
    } catch {
      setError("Network error during batch import.");
    } finally {
      setLoading(false);
    }
  };

  const handleCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    // Skip header row if present
    const startIdx = lines[0]?.toLowerCase().includes("text") ? 1 : 0;
    const parsedRows = lines.slice(startIdx, startIdx + 50).map((line) => {
      const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
      return {
        text: cols[0] ?? "",
        district: cols[1] || undefined,
        reopenCount: Number(cols[2] ?? 0),
        prematureClosure: cols[3]?.toLowerCase() === "true",
      };
    });

    if (parsedRows.length === 0) {
      setError("CSV file has no valid rows (expected: text,district,reopenCount,prematureClosure).");
      return;
    }
    await runBatchUpload(parsedRows);
  };

  return (
    <section
      id="intake"
      className="bg-[#F8FAFC] py-16 px-4 sm:px-8 border-b border-slate-200"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] mb-1">
              Live Grievance Ingestion &amp; Clustering
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Analyze Single Complaint or Bulk CSV Export
            </h2>
          </div>

          <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => setTab("single")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === "single"
                  ? "bg-[#0F172A] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Single / Voice
            </button>
            <button
              type="button"
              onClick={() => setTab("batch")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === "batch"
                  ? "bg-[#0F172A] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Bulk CSV Import
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Panel */}
          {tab === "single" ? (
            <form
              onSubmit={handleSubmitSingle}
              className="lg:col-span-6 rounded-3xl bg-white border border-black/10 p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((s) => (
                  <button
                    type="button"
                    key={s.label}
                    onClick={() => {
                      setText(s.text);
                      setDistrict(s.district);
                    }}
                    className="rounded-full bg-[#F5F0E8] hover:bg-[#F5C518] px-3 py-1 text-xs font-semibold text-[#141210] transition-colors cursor-pointer"
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/65 mb-1.5">
                  Enter or Dictate Citizen Complaint (Hindi / Hinglish / English)
                </label>
                <textarea
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type or speak a complaint in Hindi, Hinglish, or English..."
                  className="w-full rounded-2xl border border-black/15 bg-[#FAF7F2] p-3.5 text-sm text-[#141210] focus:outline-none focus:ring-2 focus:ring-[#7A141D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-black/65 mb-1">
                    District
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as DistrictName)}
                    className="w-full rounded-xl border border-black/15 bg-[#FAF7F2] px-3 py-2 text-sm font-medium"
                  >
                    {(
                      ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Rewa"] as DistrictName[]
                    ).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2.5 rounded-xl border border-black/15 bg-[#FAF7F2] px-3 py-2 cursor-pointer mt-4 sm:mt-0">
                  <input
                    type="checkbox"
                    checked={isRepeat}
                    onChange={(e) => setIsRepeat(e.target.checked)}
                    className="accent-[#7A141D] h-4 w-4"
                  />
                  <span className="text-xs font-medium text-[#141210]">
                    Repeat / Reopened Complaint
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F5F0E8] p-3 border border-black/10">
                <label className="flex items-center gap-2 text-xs text-[#141210] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={voiceConsent}
                    onChange={(e) => setVoiceConsent(e.target.checked)}
                    className="accent-[#7A141D] h-4 w-4"
                  />
                  <span>Citizen consent given for voice-to-text</span>
                </label>
                <button
                  type="button"
                  disabled={!voiceConsent || listening}
                  onClick={handleVoiceInput}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#141210] disabled:opacity-40 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  {listening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5 text-[#F5C518]" /> Listening...
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#F5C518]" /> Dictate (HI/EN)
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white py-3.5 px-6 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading ? "Analyzing & Redacting PII..." : "Analyze & Link to Root Cause"}
                <Send className="w-4 h-4 text-white" />
              </button>
            </form>
          ) : (
            <div className="lg:col-span-6 rounded-3xl bg-white border border-black/10 p-6 shadow-sm space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-sm font-bold text-[#141210]">
                  <FileSpreadsheet className="w-5 h-5 text-[#7A141D]" />
                  <span>Import CM Helpline 181 CSV Export (up to 50 rows)</span>
                </div>
                <p className="text-xs text-black/65 leading-relaxed">
                  CSV columns: <code className="bg-black/5 px-1.5 py-0.5 rounded">text, district, reopenCount, prematureClosure</code>.
                  Every row is automatically scrubbed for phone numbers, names, Aadhaar, and PAN before clustering.
                </p>

                <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/20 bg-[#FAF7F2] hover:border-[#7A141D] p-8 cursor-pointer transition-colors">
                  <Upload className="w-7 h-7 text-[#7A141D]" />
                  <span className="text-sm font-semibold text-[#141210]">
                    Choose CSV File to Analyze
                  </span>
                  <span className="text-xs text-black/55">
                    Runs PII redaction + semantic cluster matching
                  </span>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvFile}
                    disabled={loading}
                    className="hidden"
                  />
                </label>

                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                    {error}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => runBatchUpload(SAMPLE_BATCH_ROWS)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#141210] hover:bg-black/85 text-[#F5C518] py-3.5 px-6 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? "Processing 5-District Batch..."
                  : "Run Sample 5-Ticket CM Helpline Batch"}
              </button>
            </div>
          )}

          {/* Right Live Output */}
          <div className="lg:col-span-6 rounded-2xl bg-[#0F172A] text-white p-6 border border-slate-800 flex flex-col justify-between">
            {batchResult ? (
              <div className="space-y-5 my-auto">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[#F5C518]">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Batch Import Processed &amp; Clustered</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-xs text-white/60">Tickets Processed</div>
                    <div className="text-3xl font-extrabold text-white mt-1">
                      {batchResult.processedCount}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-xs text-white/60">Linked to Existing Clusters</div>
                    <div className="text-3xl font-extrabold text-[#F5C518] mt-1">
                      {batchResult.duplicatesLinked}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-xs text-white/60">New Root Causes Found</div>
                    <div className="text-3xl font-extrabold text-white mt-1">
                      {batchResult.newClustersCreated}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-xs text-white/60">PII Tokens Redacted</div>
                    <div className="text-3xl font-extrabold text-[#F5C518] mt-1">
                      {batchResult.totalPiiRedacted}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-white/65">
                  All clusters, district counts, and governance audit logs above
                  have been updated with this batch.
                </p>
              </div>
            ) : !result ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-3">
                <Shield className="w-10 h-10 text-[#F5C518]" />
                <div className="text-2xl font-bold">
                  Ready to Analyze Complaints
                </div>
                <p className="max-w-md text-sm text-white/65">
                  Enter a single complaint or import a CSV batch to see personal
                  details hidden, matching root causes linked, and recommended
                  preventive fixes.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5C518]">
                    <CheckCircle2 className="w-4 h-4" />
                    Ingested · {result.ticketCode}
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
                    {result.classification.usedGemini ? "Gemini 3.8 Flash" : "Bilingual NLP"} ·{" "}
                    {Math.round(result.classification.confidence * 100)}% conf
                  </span>
                </div>

                <div className="rounded-2xl bg-black/40 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[#F5C518]">
                      Privacy-Protected Text Stored
                    </span>
                    <span className="text-xs text-white/65">
                      {result.redaction.redactedCount} detail(s) hidden
                    </span>
                  </div>
                  <p className="text-sm text-white/90">
                    {result.redaction.redactedText}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/5 p-3">
                    <div className="text-xs text-white/55">Department &amp; Issue</div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      {result.classification.department}
                    </div>
                    <div className="text-xs text-[#F5C518]">
                      {result.classification.category}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-3">
                    <div className="text-xs text-white/55">Root-Cause Match</div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      {result.classification.matchedClusterId
                        ? `Linked → ${result.classification.matchedClusterId}`
                        : "New Root-Cause Cluster"}
                    </div>
                    <div className="text-xs text-white/70">
                      {result.classification.district} · {result.classification.blockWard}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#1E3A8A] p-4 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-200">
                    <Sparkles className="w-3.5 h-3.5" />
                    Why It Linked &amp; Recommended Fix
                  </div>
                  <p className="text-xs text-white/85">
                    {result.classification.explainableReason}
                  </p>
                  <div className="pt-2 border-t border-white/15 text-xs font-semibold text-white">
                    Recommended Action: {result.classification.recommendedIntervention}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
