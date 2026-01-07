"use client";
import Link from "next/link";
import { ClipboardList, ShoppingCart, Package2, Building2, Truck, Boxes } from "lucide-react";
import { PermissionGuard } from "@/app/components/auth/PermissionGuard";

const cards = [
  { href: "/main/logistics/requisitions", title: "Requisições", desc: "Criar e aprovar requisições de compra", icon: ClipboardList },
  { href: "/main/logistics/purchase-orders", title: "Ordens de Compra", desc: "Gerenciar ordens e status de entrega", icon: ShoppingCart },
  { href: "/main/logistics/receipts", title: "Recebimento", desc: "Registrar entrada de materiais", icon: Truck },
  { href: "/main/logistics/inventory", title: "Inventário", desc: "Consultar estoque e movimentações", icon: Boxes },
  { href: "/main/logistics/fornecedores", title: "Fornecedores", desc: "Cadastrar e listar fornecedores", icon: Building2 },
];

export default function LogisticsIndexPage() {
  return (
    <PermissionGuard requiredPermission="/main/logistics">
      <LogisticsContent />
    </PermissionGuard>
  );
}

function LogisticsContent() {
  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <Package2 className="h-9 w-9 text-blue-600" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Logística</h1>
            <p className="text-sm text-slate-600 mt-1">Central de operações de materiais, fornecedores e compras</p>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(c => {
            const Icon = c.icon;
            return (
              <Link
                key={c.href}
                href={c.href}
                className="group border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-white to-slate-50/40 hover:shadow-sm hover:border-slate-300 transition-colors flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-md bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                    <Icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-sm font-semibold text-slate-900 truncate">{c.title}</h2>
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{c.desc}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-auto pt-1">
                  <span className="text-[11px] font-medium text-blue-600 group-hover:text-blue-700">Acessar</span>
                  <span className="text-[10px] text-slate-400">{c.href.replace('/main/logistics/', '')}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
