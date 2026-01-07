'use client';

import { useAuth } from '@/app/context/authContext';
import { PermissionName } from '@/app/schemas/model';
import { navConfig } from './nav-config';
import { NavItem } from './nav-item';

export function ConfigAside() {
  const { user } = useAuth();

  return (
    <aside className="w-64 shrink-0 gap-y-6 hidden xl:flex flex-col h-full max-h-[calc(100dvh_-_69px)] bg-white border-r border-border">
      <nav className="flex-1 overflow-y-auto px-3 space-y-1 mt-2">
        {navConfig
          .filter((navItem) => {
            const permissions = user?.permissions || [];

            if (navItem.name === 'Usuários' || navItem.name === 'Responsáveis') {
              return permissions.includes(PermissionName.MANAGE_USERS);
            }
            
            if (navItem.name === 'Terapias') {
              return permissions.includes(PermissionName.MANAGE_THERAPIES);
            }

            if (navItem.name === 'Formulário de terapia') {
              return permissions.includes(PermissionName.ACCESS_SETTINGS);
            }

            return true;
          })
          .map((navItem) => (
            <NavItem key={navItem.href} {...navItem} />
          ))}
      </nav>
    </aside>
  );
}