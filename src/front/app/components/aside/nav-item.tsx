// components/aside/nav-item.tsx
"use client";

import { usePathname } from "next/navigation";
import type { NavItem as NavItemType } from "./nav-config";
import Link from "next/link";
import { cn } from "@/app/lib/utils";
import { useSidebarContext } from "@/app/context/useSidebarContext";

interface Props extends Omit<NavItemType, 'subItens'> {
  subItens?: { name: string; href: string }[];
}

export function NavItem({ name, href, icon: Icon, partial, subItens }: Props) {
  const pathname = usePathname();
  const { setSidebarOpen } = useSidebarContext();

  const handleClick = () => {
    if (window.innerWidth < 1280) {
      setSidebarOpen(false);
    }
  };

  const active = partial ? pathname.startsWith(href) : pathname === href;

  return (
    <div className="space-y-1">
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        onClick={handleClick}
        className={cn(
          "flex items-center hover:bg-neutral-100 transition-colors duration-500 rounded-md gap-2 px-2 py-2.5 bg-transparent text-[#495057]",
          {
            "text-primary bg-[#F1F0FF] pointer-events-none": active,
          }
        )}
      >
        <Icon className="size-4" />
        <p className="leading-normal text-[15px] font-medium">{name}</p>
      </Link>
      {active && subItens && subItens.length > 0 && (
        <ul className="ml-6 pl-1 border-l border-neutral-200 space-y-0.5" aria-label={`Sub navegação de ${name}`}>
          {subItens.map((s) => {
            const subActive = pathname === s.href;
            return (
              <li key={s.href}>
                <Link
                  href={s.href}
                  aria-current={subActive ? 'page' : undefined}
                  onClick={handleClick}
                  className={cn(
                    "block text-sm rounded-md px-2 py-1.5 hover:bg-neutral-100 text-neutral-600",
                    {
                      "text-primary bg-[#F1F0FF] font-medium": subActive,
                    }
                  )}
                >
                  {s.name}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
