"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/app/lib/utils";

export default function LogisticsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const tabs = [
    { name: "Requisições", href: "/main/logistics/requisitions" },
    { name: "Ordens de Compra", href: "/main/logistics/purchase-orders" },
    { name: "Recebimento", href: "/main/logistics/receipts" },
    { name: "Inventário", href: "/main/logistics/inventory" },
    { name: "Fornecedores", href: "/main/logistics/fornecedores" },
  ];

  return (
    <div className="p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Logística</h1>
      </div>
      <div className="mt-4 border-b border-neutral-200">
        <nav className="-mb-px flex gap-4 overflow-x-auto" aria-label="Navegação de etapas">
          {tabs.map((t) => {
            const active = pathname === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap border-b-2 px-2 py-2 text-sm",
                  active ? "border-primary text-primary" : "border-transparent text-neutral-600 hover:text-neutral-800"
                )}
              >
                {t.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}
