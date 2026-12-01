"use client";

import { useEffect, useState } from "react";
import { Upload, FileSpreadsheet, AlertTriangle, CheckCircle2, Mic, MicOff, Send } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ImportBatchRecord, MP_DEPARTMENTS, MP_DISTRICTS } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";

interface ParsedPreviewRow {
  [key: string]: string;
}

export default function DataImportPage() {
  const { user } = useDemoSession();
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<ParsedPreviewRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [colMap, setColMap] = useState({
    description: "",
    department: "",
    district: "",
    block: "",
    category: "",
    submissionDate: "",
  });
  const [batches, setBatches] = useState<ImportBatchRecord[]>([]);
  const [lastBatch, setLastBatch] = useState<ImportBatchRecord | null>(null);
  const [importing, setImporting] = useState(false);

  // Consented Single / Voice Intake state
  const [mode, setMode] = useState<"csv" | "voice">("csv");
  const [singleText, setSingleText] = useState(
    "गाँव में पिछले 7 दिनों से नल जल योजना का पानी नहीं आ रहा है। मेरा फोन 9826012345 है।"
  );
  const [singleDept, setSingleDept] = useState<string>(MP_DEPARTMENTS[0]);
  const [singleDist, setSingleDist] = useState<string>("Sehore");
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);

  const handleVoiceDictate = () => {
    if (!voiceConsent) return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceStatus("Speech-to-text requires Chrome or Edge browser.");
      return;
    }
    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = "hi-IN";
    rec.interimResults = false;
    setListening(true);
    setVoiceStatus(null);
    rec.onresult = (ev) => {
      const t = ev.results[0]?.[0]?.transcript;
      if (t) setSingleText((prev) => (prev ? `${prev} ${t}` : t));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setImporting(true);
    const res = await fetch("/api/grievances/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: voiceConsent ? "consented_voice_intake" : "single_text_intake",
        uploadedBy: user?.name ?? "Data Analyst",
        rows: [
          {
            description: singleText,
            department: singleDept,
            district: singleDist,
            submissionDate: new Date().toISOString(),
          },
        ],
      }),
    });
    const d = await res.json();
    if (d.batch) {
      setLastBatch(d.batch);
      setBatches((prev) => [d.batch, ...prev]);
    }
    setImporting(false);
  };

  useEffect(() => {
    fetch("/api/grievances/import")
      .then((r) => r.json())
      .then((d) => setBatches(d.batches ?? []));
  }, []);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return;

    const cols = lines[0].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
    setHeaders(cols);

    const rows: ParsedPreviewRow[] = lines.slice(1, 201).map((line) => {
      const vals = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim());
      const obj: ParsedPreviewRow = {};
      cols.forEach((h, i) => {
        obj[h] = vals[i] ?? "";
      });
      return obj;
    });
    setRawRows(rows);

    const findCol = (candidates: string[]) =>
      cols.find((c) => candidates.some((k) => c.toLowerCase().includes(k))) ??
      cols[0] ??
      "";

    setColMap({
      description: findCol(["desc", "text", "complaint", "grievance"]),
      department: findCol(["dept", "department"]),
      district: findCol(["dist", "district"]),
      block: findCol(["block", "tehsil", "ward"]),
      category: findCol(["cat", "category", "type"]),
      submissionDate: findCol(["date", "submitted"]),
    });
  };

  const loadSampleCsv = () => {
    setFileName("sample_cm_181_export.csv");
    const sampleHeaders = ["complaint_text", "dept_name", "district_name", "block", "category", "date"];
    setHeaders(sampleHeaders);
    setRawRows([
      {
        complaint_text: "Water supply has not been available in our village for five days. Contact 9826012345.",
        dept_name: "Public Health Engineering",
        district_name: "Sehore",
        block: "Ichhawar",
        category: "Drinking Water Supply",
        date: "2026-11-28",
      },
      {
        complaint_text: "Old age pension delayed 3 months for Aadhaar 4512 8890 1234.",
        dept_name: "Social Justice",
        district_name: "Rewa",
        block: "Sirmour",
        category: "Pension Payment Delay",
        date: "2026-11-27",
      },
      {
        complaint_text: "Short",
        dept_name: "Energy",
        district_name: "UnknownDistrict",
        block: "Kolar",
        category: "Electricity Interruption",
        date: "invalid-date",
      },
    ]);
    setColMap({
      description: "complaint_text",
      department: "dept_name",
      district: "district_name",
      block: "block",
      category: "category",
      submissionDate: "date",
    });
  };

  const runStagedImport = async () => {
    setImporting(true);
    const mapped = rawRows.map((r) => ({
      description: r[colMap.description] ?? "",
      department: r[colMap.department] ?? "",
      district: r[colMap.district] ?? "",
      block: r[colMap.block] ?? "",
      category: r[colMap.category] ?? "",
      submissionDate: r[colMap.submissionDate] ?? "",
    }));

    const res = await fetch("/api/grievances/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: fileName || "staged_import.csv",
        uploadedBy: user?.name ?? "Data Analyst",
        rows: mapped,
      }),
    });
    const d = await res.json();
    if (d.batch) {
      setLastBatch(d.batch);
      setBatches((prev) => [d.batch, ...prev]);
    }
    setImporting(false);
  };

  return (
    <AppShell
      title="Staged CSV Data Import"
      subtitle="Flexible column mapping, validation, duplicate detection & explicit error reporting (never silently discards rows)"
    >
      <div className="space-y-6">
        <div className="inline-flex rounded-lg bg-white border border-slate-200 p-1">
          <button
            type="button"
            onClick={() => setMode("csv")}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              mode === "csv" ? "bg-[#0F172A] text-white" : "text-slate-600"
            }`}
          >
            Staged CSV Upload
          </button>
          <button
            type="button"
            onClick={() => setMode("voice")}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              mode === "voice" ? "bg-[#0F172A] text-white" : "text-slate-600"
            }`}
          >
            Live Complaint / Consented Voice (HI/EN)
          </button>
        </div>

        {mode === "voice" ? (
          <form
            onSubmit={handleSingleSubmit}
            className="rounded-xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <div className="text-sm font-bold text-[#0F172A]">
              Bilingual Complaint Intake (Hindi / Hinglish / English)
            </div>
            <textarea
              rows={3}
              required
              value={singleText}
              onChange={(e) => setSingleText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <select
                value={singleDept}
                onChange={(e) => setSingleDept(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
              >
                {MP_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={singleDist}
                onChange={(e) => setSingleDist(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
              >
                {MP_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={voiceConsent}
                  onChange={(e) => setVoiceConsent(e.target.checked)}
                />
                <span>Explicit citizen consent obtained for speech-to-text</span>
              </label>
              <button
                type="button"
                disabled={!voiceConsent || listening}
                onClick={handleVoiceDictate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] disabled:opacity-40 text-white px-3 py-1.5 font-semibold cursor-pointer"
              >
                {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                {listening ? "Listening..." : "Dictate (hi-IN)"}
              </button>
            </div>
            {voiceStatus && <div className="text-xs text-rose-600">{voiceStatus}</div>}
            <button
              type="submit"
              disabled={importing}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {importing ? "Processing..." : "Mask PII, Map Taxonomy & Check Duplicates"}
            </button>
          </form>
        ) : (
        <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <FileSpreadsheet className="w-4 h-4 text-[#2563EB]" />
              <span>Step 1: Upload CSV or Load Sample Export</span>
            </div>
            <button
              onClick={loadSampleCsv}
              className="rounded-lg border border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              Load Sample CSV (with 1 invalid test row)
            </button>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#2563EB] bg-slate-50 p-6 cursor-pointer">
            <Upload className="w-6 h-6 text-[#2563EB]" />
            <span className="text-xs font-semibold text-slate-700">
              {fileName ? `Selected: ${fileName} (${rawRows.length} rows)` : "Click to choose a .csv file"}
            </span>
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          </label>

          {headers.length > 0 && (
            <div className="space-y-4 pt-3 border-t border-slate-200">
              <div className="text-xs font-bold text-slate-700">
                Step 2: Map Flexible CSV Columns
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                {(Object.keys(colMap) as Array<keyof typeof colMap>).map((field) => (
                  <div key={field}>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1 capitalize">
                      {field}
                    </label>
                    <select
                      value={colMap[field]}
                      onChange={(e) =>
                        setColMap((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                    >
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <button
                onClick={runStagedImport}
                disabled={importing}
                className="rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                {importing ? "Validating & Importing..." : `Validate & Import ${rawRows.length} Rows`}
              </button>
            </div>
          )}
        </div>
        )}

        {lastBatch && (
          <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Import Summary ({lastBatch.id}): {lastBatch.validRows} valid ·{" "}
                {lastBatch.duplicateRows} potential duplicates flagged ·{" "}
                {lastBatch.invalidRows} invalid
              </span>
            </div>
            {lastBatch.errors.length > 0 && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> Validation Error Report:
                </div>
                {lastBatch.errors.map((err, i) => (
                  <div key={i}>{err}</div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0F172A]">Import History</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {batches.map((b) => (
              <div key={b.id} className="py-3 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-bold text-[#0F172A]">{b.fileName}</span>{" "}
                  <span className="text-slate-500">by {b.uploadedBy}</span>
                </div>
                <div className="text-slate-600">
                  Total: {b.totalRows} · Valid: {b.validRows} · Duplicates: {b.duplicateRows} · Errors: {b.invalidRows}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
