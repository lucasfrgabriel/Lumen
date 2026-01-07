"use client";

import { navConfig } from "./nav-config";
import { useAuth } from "@/app/context/authContext";
import { NavItem } from "./nav-item";

export function Nav() {
  const { user } = useAuth();
  return (
    <nav className="flex-1 overflow-y-auto px-3 space-y-1 mt-2">
      {navConfig
        .filter((navItem) => {
          const perms = (user as any)?.permissions as string[] | undefined;
          if (!perms || perms.length === 0) return true; // fallback: show all if no perms loaded
          // Allow if top-level href is permitted or any sub-item is permitted
          const allowedTop = perms.includes(navItem.href);
          const allowedSub = navItem.subItens?.some((si) => perms.includes(si.href));
          return allowedTop || !!allowedSub;
        })
        .map((navItem) => (
        <NavItem key={navItem.href} {...navItem} />
      ))}
    </nav>
  );
}
