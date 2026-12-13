import { useApi } from "@/hooks/useApi";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ErrorNote, Loading } from "@/components/admin/ui";

export default function SettingsPage() {
  const { data, error } = useApi("/api/admin/settings");
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Loading />;
  return <SettingsForm initial={data.settings} />;
}
