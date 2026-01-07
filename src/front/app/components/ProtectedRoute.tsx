"use client";

import { useAuth } from "@/app/context/authContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string;
  requiredAnyPermissions?: string[];
}

export function ProtectedRoute({
  children,
  requiredPermission,
  requiredAnyPermissions,
}: ProtectedRouteProps) {
  const { user, hasPermission, hasAnyPermission, permissions } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/auth/employee/login");
      return;
    }

    // Aguardar permissões carregarem
    if (permissions.length === 0) {
      return;
    }

    if (requiredPermission && !hasPermission(requiredPermission)) {
      router.push("/main/dashboard");
      return;
    }

    if (requiredAnyPermissions && !hasAnyPermission(requiredAnyPermissions)) {
      router.push("/main/dashboard");
      return;
    }
  }, [user, permissions, requiredPermission, requiredAnyPermissions]);

  if (!user) {
    return null;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Olá, {user.nome}! 👋</h1>
          <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
        </div>
      </div>
    );
  }

  if (requiredAnyPermissions && !hasAnyPermission(requiredAnyPermissions)) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Olá, {user.nome}! 👋</h1>
          <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
