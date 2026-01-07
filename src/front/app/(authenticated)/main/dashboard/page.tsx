import { DashboardHeader } from "./_components/header";
import { MetricsCards } from "./_components/metrics-cards";
import { PermissionGuard } from "@/app/components/auth/PermissionGuard";

export default function Page() {
  return (
    <PermissionGuard requiredPermission="/main/dashboard">
      <div className="py-8 bg-white px-6 space-y-6">
        <DashboardHeader />
        <MetricsCards />
      </div>
    </PermissionGuard>
  );
}
