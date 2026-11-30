import { getDashboardData } from "@/lib/store";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getDashboardData();
  return <DashboardClient initialData={initialData} />;
}
