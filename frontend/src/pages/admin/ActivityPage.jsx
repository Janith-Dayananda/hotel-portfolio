import { useApi } from "@/hooks/useApi";
import { ActivityView } from "@/components/admin/ActivityView";
import { ErrorNote, Loading } from "@/components/admin/ui";

export default function ActivityPage() {
  const { data, error } = useApi("/api/admin/activity-logs");
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Loading />;
  return <ActivityView initial={data.activity} />;
}
