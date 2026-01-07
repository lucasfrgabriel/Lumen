'use client';

import { BriefcaseIcon, CalendarBlankIcon, DesktopIcon, FilesIcon, UsersIcon } from '@phosphor-icons/react';
import { HouseIcon } from 'lucide-react';
import { ElementType } from 'react';

export type NavItem = {
  name: string;
  href: string;
  icon: ElementType;
  subItens?: Omit<NavItem, 'icon'>[];
  hidden?: boolean;
  partial?: boolean;
  showingName?: string;
};

export const navConfig: NavItem[] = [
  {
    name: 'Início',
    href: '/main/dashboard',
    icon: HouseIcon,
    showingName: 'Dashboard',
  },
  {
    name: 'Agenda',
    href: '/main/schedule',
    icon: CalendarBlankIcon,
    showingName: 'Agenda',
  },
  {
    name: 'Obras',
    href: '/main/projects',
    icon: UsersIcon,
    showingName: 'Obras',
    partial: true,
  },
  {
    name: 'Logística',
    href: '/main/logistics',
    icon: BriefcaseIcon,
    showingName: 'Logística',
    subItens: [
      { name: 'Requisições', href: '/main/logistics/requisitions' },
      { name: 'Ordens de Compra', href: '/main/logistics/purchase-orders' },
      { name: 'Recebimento', href: '/main/logistics/receipts' },
      { name: 'Inventário', href: '/main/logistics/inventory' },
      { name: 'Fornecedores', href: '/main/logistics/fornecedores' },
    ],
  },
  {
    name: 'Financeiro',
    href: '/main/finance',
    icon: DesktopIcon,
    showingName: 'Financeiro',
  },
  {
    name: 'Relatórios',
    href: '/main/reports',
    icon: FilesIcon,
    showingName: 'Relatórios',
  },
];

export function getShowingName(href: string) {
  const navItem =
    navConfig.find((item) => href.includes(item.href))

  if (!navItem && href.includes('/config')) {
    return 'Configurações';
  }

  // exact match or partial routes like /main/projects/register should still show "Obras"
  if (navItem && (navItem.href === href || navItem.partial)) {
    return navItem.showingName;
  }

}
