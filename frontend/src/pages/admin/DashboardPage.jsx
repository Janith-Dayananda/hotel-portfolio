import { useApi } from "@/hooks/useApi";
import { Dashboard } from "@/components/admin/Dashboard";
import { ErrorNote, Skeleton } from "@/components/admin/ui";

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard">
      <Skeleton className="mb-6 h-44 !rounded-2xl" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36 !rounded-xl" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-80 !rounded-xl" />
        <Skeleton className="h-80 !rounded-xl" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const home = useApi("/api/portfolio");
  const log = useApi("/api/admin/dashboard");
  const error = home.error || log.error;
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!home.data || !log.data) return <DashboardSkeleton />;
  return <Dashboard items={home.data.items} content={home.data.content ?? {}} activity={log.data.activity} />;
}
