import { ScheduleContent } from "./_components";
import { PermissionGuard } from "@/app/components/auth/PermissionGuard";

export default function SchedulePage() {
  return (
    <PermissionGuard requiredPermission="/main/schedule">
      <ScheduleContent />
    </PermissionGuard>
  );
}
