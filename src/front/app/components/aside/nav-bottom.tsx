'use client';

import { Gear } from '@phosphor-icons/react';
import { LogoutButton } from '../auth/LogoutButton';
import { NavItem } from './nav-item';
import { useAuth } from '@/app/context/authContext';

export function NavBottom() {
  const { user } = useAuth();
  
  // Verifica se o usuário tem permissão para acessar Configurações
  const perms = (user as any)?.permissions as string[] | undefined;
  const hasConfigPermission = !perms || perms.length === 0 || perms.includes('/main/config');

  return (
    <div className="border-t border-border px-3 py-6 space-y-1">
      <div className="block xl:hidden">
        <LogoutButton />
      </div>

      {hasConfigPermission && (
        <div className="hidden xl:block">
          <NavItem href="/main/config" name="Configurações" icon={Gear} />
        </div>
      )}
    </div>
  );
}
