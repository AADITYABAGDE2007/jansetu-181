"use client";

import { Shield, GitMerge, ClipboardCheck } from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: Shield,
    title: "Automatic Privacy Protection",
    desc: "Names, phone numbers, and Aadhaar IDs are automatically hidden from Hindi, English, or voice complaints before analysis.",
  },
  {
    num: "02",
    icon: GitMerge,
    title: "Spot Recurring Problems",
    desc: "Similar complaints from the same area are grouped together to uncover the real underlying issue and incomplete closures.",
  },
  {
    num: "03",
    icon: ClipboardCheck,
    title: "Guide Permanent Fixes",
    desc: "Department officers get clear evidence and practical action steps, then approve and track fixes until repeat complaints stop.",
  },
];

export function PipelineSection() {
  return (
    <section
      id="how-it-works"
      className="bg-white py-20 px-4 sm:px-6 border-b border-black/10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-[#7A141D] mb-2">
            How It Works
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141210]">
            From Repeated Complaints to Lasting Solutions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7A141D] text-[#F5C518]">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-3xl font-extrabold text-black/15">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#141210]">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-black/65 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
