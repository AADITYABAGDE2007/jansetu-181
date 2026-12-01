"use client";

import { useEffect, useState } from "react";
import {
  AuditLogEntry,
  DistrictName,
  DistrictSummary,
  Grievance,
  PilotMetrics,
  RootCauseCluster,
} from "@/lib/types";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { Navbar } from "./Navbar";
import { HeroRadar } from "./HeroRadar";
import { MetricsStrip } from "./MetricsStrip";
import { TrendAlertsSection } from "./TrendAlertsSection";
import { ClusterSection } from "./ClusterSection";
import { GeospatialMap } from "./GeospatialMap";
import { IntakeSimulator } from "./IntakeSimulator";
import { ClusterDrawer } from "./ClusterDrawer";
import { AuditSection } from "./AuditSection";
import { Footer } from "./Footer";
import { AuthModal } from "./AuthModal";

export interface DashboardPayload {
  clusters: RootCauseCluster[];
  grievances: Grievance[];
  auditLogs: AuditLogEntry[];
  metrics: PilotMetrics;
  districts: DistrictSummary[];
  storageMode: string;
}

export function DashboardClient({
  initialData,
}: {
  initialData: DashboardPayload;
}) {
  const [data, setData] = useState<DashboardPayload>(initialData);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictName | "ALL">(
    "ALL"
  );
  const [activeCluster, setActiveCluster] = useState<RootCauseCluster | null>(
    null
  );
  const [authOpen, setAuthOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;

    sb.auth.getSession().then(({ data: sessionData }) => {
      setUserEmail(sessionData.session?.user?.email ?? null);
      setAccessToken(sessionData.session?.access_token ?? null);
    });

    const { data: listener } = sb.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
      setAccessToken(session?.access_token ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const sb = getSupabaseBrowserClient();
    if (sb) {
      await sb.auth.signOut();
    }
  };

  const handleDashboardUpdate = (updated: unknown) => {
    if (updated && typeof updated === "object" && "clusters" in updated) {
      setData(updated as DashboardPayload);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar
        totalTickets={data.metrics.totalTicketsAnalyzed}
        userEmail={userEmail}
        onOpenAuth={() => setAuthOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="lg:pl-64 flex flex-col min-h-screen">
        <HeroRadar
          clusters={data.clusters}
          onInspectCluster={(cluster) => setActiveCluster(cluster)}
        />

        <MetricsStrip metrics={data.metrics} />

        <TrendAlertsSection
          clusters={data.clusters}
          onInspectCluster={(cluster) => setActiveCluster(cluster)}
        />

        <ClusterSection
          clusters={data.clusters}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onInspectCluster={(cluster) => setActiveCluster(cluster)}
        />

        <GeospatialMap
          districts={data.districts}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
        />

        <IntakeSimulator onSubmitted={handleDashboardUpdate} />

        <AuditSection auditLogs={data.auditLogs} />

        <Footer />
      </main>

      <ClusterDrawer
        key={activeCluster?.id ?? "none"}
        cluster={activeCluster}
        grievances={data.grievances}
        accessToken={accessToken}
        userEmail={userEmail}
        onOpenAuth={() => setAuthOpen(true)}
        onClose={() => setActiveCluster(null)}
        onUpdated={handleDashboardUpdate}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
