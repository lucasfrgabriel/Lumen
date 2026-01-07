"use client";

import { useEffect, useState } from "react";
import {
    getRequisicoes,
    getOrdensCompra,
    getItensEstoqueBaixo,
    getInventario,
} from "@/app/lib/api/logistica";
import { Package, ShoppingCart, AlertTriangle, Archive, TrendingUp, TrendingDown } from "lucide-react";

interface MetricCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    description?: string;
    loading?: boolean;
    gradient: string;
    iconBg: string;
    iconColor: string;
}

function MetricCard({ title, value, icon, description, loading, gradient, iconBg, iconColor }: MetricCardProps) {
    return (
        <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group`}>
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12 group-hover:scale-110 transition-transform duration-500" />

            <div className="relative z-10">
                {/* Icon */}
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl ${iconBg} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <div className={iconColor}>
                        {icon}
                    </div>
                </div>

                {/* Title */}
                <h3 className="text-sm font-medium text-white/80 mb-2">
                    {title}
                </h3>

                {/* Value */}
                <div className="flex items-baseline gap-2 mb-2">
                    {loading ? (
                        <div className="h-10 w-24 bg-white/20 animate-pulse rounded-lg" />
                    ) : (
                        <p className="text-4xl font-bold text-white">
                            {value}
                        </p>
                    )}
                </div>

                {/* Description */}
                {description && (
                    <p className="text-xs text-white/70 font-medium">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

export function MetricsCards() {
    const [loading, setLoading] = useState(true);
    const [metrics, setMetrics] = useState({
        requisicoesPendentes: 0,
        ordensEmTransito: 0,
        itensEstoqueBaixo: 0,
        totalItensInventario: 0,
    });

    useEffect(() => {
        async function fetchMetrics() {
            try {
                setLoading(true);

                // Buscar dados em paralelo
                const [requisicoes, ordens, estoqueBaixo, inventario] = await Promise.all([
                    getRequisicoes({ status: "PENDENTE" }).catch(() => []),
                    getOrdensCompra({ status: "EM_TRANSITO" }).catch(() => []),
                    getItensEstoqueBaixo().catch(() => []),
                    getInventario().catch(() => []),
                ]);

                setMetrics({
                    requisicoesPendentes: requisicoes.length,
                    ordensEmTransito: ordens.length,
                    itensEstoqueBaixo: estoqueBaixo.length,
                    totalItensInventario: inventario.length,
                });
            } catch (error) {
                console.error("Erro ao buscar métricas:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchMetrics();
    }, []);

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
                title="Requisições Pendentes"
                value={metrics.requisicoesPendentes}
                icon={<ShoppingCart className="h-7 w-7" />}
                description="Aguardando aprovação"
                loading={loading}
                gradient="from-violet-500 to-purple-600"
                iconBg="bg-white/20 backdrop-blur-sm"
                iconColor="text-white"
            />

            <MetricCard
                title="Ordens em Trânsito"
                value={metrics.ordensEmTransito}
                icon={<Package className="h-7 w-7" />}
                description="Em processo de entrega"
                loading={loading}
                gradient="from-blue-500 to-cyan-600"
                iconBg="bg-white/20 backdrop-blur-sm"
                iconColor="text-white"
            />

            <MetricCard
                title="Estoque Baixo"
                value={metrics.itensEstoqueBaixo}
                icon={<AlertTriangle className="h-7 w-7" />}
                description="Itens que precisam reposição"
                loading={loading}
                gradient="from-orange-500 to-red-600"
                iconBg="bg-white/20 backdrop-blur-sm"
                iconColor="text-white"
            />

            <MetricCard
                title="Total de Itens"
                value={metrics.totalItensInventario}
                icon={<Archive className="h-7 w-7" />}
                description="Itens no inventário"
                loading={loading}
                gradient="from-emerald-500 to-teal-600"
                iconBg="bg-white/20 backdrop-blur-sm"
                iconColor="text-white"
            />
        </div>
    );
}
