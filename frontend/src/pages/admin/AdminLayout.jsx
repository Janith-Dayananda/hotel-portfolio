import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useApi } from "@/hooks/useApi";
import { AdminShell } from "@/components/admin/AdminShell";
import { Loading } from "@/components/admin/ui";

// The gate for every admin page: asks the API who is signed in, otherwise sends you to the login page.
export default function AdminLayout() {
  const { data } = useApi("/api/auth/me");
  const { data: portfolio } = useApi("/api/portfolio");
  useEffect(() => {
    document.title = "Hotel PMS Admin";
  }, []);

  if (!data) return <Loading />;
  if (!data.admin) return <Navigate to="/admin/login" replace />;
  return (
    <AdminShell email={data.admin.email} name={data.admin.name} brandName={portfolio?.content?.brand?.name || "Hotel PMS"}>
      <Outlet context={{ admin: data.admin }} />
    </AdminShell>
  );
}
