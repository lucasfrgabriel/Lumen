"use client";

import { useAuth } from "@/app/context/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Shield, ArrowRight } from "lucide-react";
import { Button } from "@/app/components/ui/button";

interface PermissionGuardProps {
  children: React.ReactNode;
  requiredPermission: string;
  redirectTo?: string;
}

export function PermissionGuard({
  children,
  requiredPermission,
  redirectTo = "/main/dashboard",
}: PermissionGuardProps) {
  const { user, permissions } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/auth/employee/login");
      return;
    }

    // Se não tem permissões ou não tem a permissão necessária, redireciona
    if (permissions.length === 0) {
      // Aguarda as permissões carregarem
      return;
    }

    setIsChecking(false);

    if (!permissions.includes(requiredPermission)) {
      // Redireciona após 2 segundos para o usuário ver a mensagem
      const timer = setTimeout(() => {
        router.push(redirectTo);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [user, permissions, requiredPermission, redirectTo, router]);

  if (!user || isChecking) {
    return null;
  }

  if (permissions.length > 0 && !permissions.includes(requiredPermission)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="mb-6 inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-100">
            <Shield className="w-10 h-10 text-blue-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Olá, {user.nome}! 👋
          </h1>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
