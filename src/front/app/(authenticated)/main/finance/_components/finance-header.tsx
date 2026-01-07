"use client";

import { Tabs, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { useFindAll5 as useFindAll } from "@/app/lib/api/generated/obra-controller/obra-controller";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

const TAB_ROUTES = [
  { label: "Relatório", value: "relatorio", href: "/main/finance/relatorio" },
  { label: "Orçamento", value: "orcamento", href: "/main/finance/orcamento" },
  { label: "Lançamentos", value: "lancamentos", href: "/main/finance/lancamentos" },
] as const;

function getCurrentTab(pathname: string): (typeof TAB_ROUTES)[number]["value"] {
  if (pathname.includes("/finance/orcamento")) return "orcamento";
  if (pathname.includes("/finance/lancamentos")) return "lancamentos";
  return "relatorio";
}

export function FinanceHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data: obras } = useFindAll({ nome: "" });

  const currentTab = getCurrentTab(pathname);
  const obraId = searchParams.get("obraId") ?? "";

  const obrasOptions = useMemo(() => (Array.isArray(obras) ? obras : []), [obras]);

  const handleTabChange = (value: string) => {
    const tab = TAB_ROUTES.find((t) => t.value === value);
    if (!tab) return;
    const params = new URLSearchParams(searchParams.toString());
    const qs = params.toString();
    router.push(qs ? `${tab.href}?${qs}` : tab.href);
  };

  const handleObraChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("obraId", value);
    else params.delete("obraId");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="bg-white">
      <div className="px-4 pt-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <Tabs value={currentTab} onValueChange={handleTabChange}>
            <TabsList>
              {TAB_ROUTES.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} aria-current={currentTab === tab.value ? "page" : undefined}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="min-w-64">
            <Select value={obraId} onValueChange={handleObraChange}>
              <SelectTrigger className="min-w-64">
                <SelectValue placeholder="Selecionar obra" />
              </SelectTrigger>
              <SelectContent>
                {obrasOptions?.map((obra) => (
                  <SelectItem key={obra.id} value={String(obra.id)}>
                    {obra.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
