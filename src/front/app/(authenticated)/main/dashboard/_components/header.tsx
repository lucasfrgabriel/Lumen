"use client";

import { PageTitle } from "@/app/components/ui/page-title";
import { useAuth } from "@/app/context/authContext";
import { formatDate } from "@/app/lib/utils";

export function DashboardHeader() {
  const { user } = useAuth();
  return (
    <PageTitle
      title={`Bem vindo, ${user?.nome?.split(" ")?.[0] || "Usuário"}! 👋`}
      description={formatDate(new Date(), "eeee',' dd 'de' MMMM 'de' yyyy")}
      classNames={{
        mainWrapperClass: "mb-2",
      }}
    />
  );
}
