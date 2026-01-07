"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/app/lib/utils";

type FinanceNavItem = {
  name: string;
  href: string;
};

const financeNav: FinanceNavItem[] = [
  { name: "Orçamento", href: "/main/finance/orcamento" },
  { name: "Lançamentos", href: "/main/finance/lancamentos" },
  { name: "Relatório", href: "/main/finance/relatorio" },
];

export function FinanceAside() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 gap-y-6 hidden xl:flex flex-col h-full max-h-[calc(100dvh_-_69px)] bg-white border-r border-border">
      <nav className="flex-1 overflow-y-auto px-3 space-y-1 mt-2">
        {financeNav.map(({ name, href }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center hover:bg-neutral-100 transition-colors duration-500 rounded-md gap-2 px-2 py-2.5 bg-transparent text-[#495057]",
                {
                  "text-primary bg-[#F1F0FF] pointer-events-none": isActive,
                }
              )}
            >
              <p className="leading-normal text-[15px] font-medium">{name}</p>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
