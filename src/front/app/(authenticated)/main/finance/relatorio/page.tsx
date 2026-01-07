"use client";

import { useSearchParams } from "next/navigation";
import api from "@/app/lib/axios";
import { Button } from "@/app/components/ui/button";
import { useGetRelatorioFinanceiro } from "@/app/lib/api/generated/financeiro-controller/financeiro-controller";
import {
  FileText,
  Download,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  DollarSign,
  PieChart,
  BarChart3,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { Skeleton } from "@/app/components/ui/skeleton";
import { PermissionGuard } from "@/app/components/auth/PermissionGuard";

export default function FinanceRelatorioPage() {
  return (
    <PermissionGuard requiredPermission="/main/finance">
      <FinanceRelatorioContent />
    </PermissionGuard>
  );
}

function FinanceRelatorioContent() {
  const searchParams = useSearchParams();
  const obraIdParam = searchParams.get("obraId");
  const obraId = obraIdParam ? Number(obraIdParam) : undefined;

  const { data, isLoading, error } = useGetRelatorioFinanceiro(
    { obraId: obraId ?? 0 },
    { query: { enabled: !!obraId } },
    undefined
  );

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="h-8 w-8 text-primary" />
              Relatório Financeiro
            </h1>
            <p className="text-sm text-slate-600 mt-1">Análise comparativa: Orçado vs. Realizado</p>
          </div>

          {!!obraId && (
            <Button
              onClick={async () => {
                if (!obraId) return;
                try {
                  const res = await api.get(`/api/financeiro/relatorio/pdf`, {
                    params: { obraId },
                    responseType: "blob",
                  });
                  const blob = new Blob([res.data], { type: "application/pdf" });
                  const url = window.URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `relatorio-financeiro-obra-${obraId}.pdf`;
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                  window.URL.revokeObjectURL(url);
                } catch (err) {
                  console.error("Erro ao exportar PDF:", err);
                }
              }}
              size="sm"
              className="flex items-center gap-2 shrink-0 w-auto"
            >
              <Download className="h-4 w-4" />
              Exportar PDF
            </Button>
          )}
        </div>

        {!obraId && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
            <AlertCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-600">Selecione uma obra para visualizar o relatório financeiro.</p>
          </div>
        )}

        {obraId && (
          <div className="space-y-6">
            {isLoading && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-32 w-full" />
                </div>
                <Skeleton className="h-96 w-full" />
              </div>
            )}
            {!!error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900">Erro ao carregar relatório</h3>
                  <p className="text-sm text-red-700 mt-1">Não foi possível carregar os dados. Tente novamente.</p>
                </div>
              </div>
            )}
            {data && (
              <div className="space-y-6">
                {/* Cards de Resumo */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Total Orçado */}
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-600 mb-1">Total Orçado</p>
                        <p className="text-2xl sm:text-3xl font-bold text-slate-900">
                          {(data.totalOrcado ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </p>
                      </div>
                      <div className="bg-blue-100 p-3 rounded-lg">
                        <PieChart className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </div>

                  {/* Total Realizado */}
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-600 mb-1">Total Realizado</p>
                        <p className="text-2xl sm:text-3xl font-bold text-slate-900">
                          {(data.totalRealizado ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </p>
                      </div>
                      <div className="bg-purple-100 p-3 rounded-lg">
                        <DollarSign className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </div>

                  {/* Percentual Gasto */}
                  <div className={`rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow ${(data.percentualGasto ?? 0) > 100
                      ? 'bg-red-50 border-red-200'
                      : (data.percentualGasto ?? 0) > 80
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-green-50 border-green-200'
                    }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-700 mb-1">Percentual Gasto</p>
                        <p className={`text-2xl sm:text-3xl font-bold ${(data.percentualGasto ?? 0) > 100
                            ? 'text-red-700'
                            : (data.percentualGasto ?? 0) > 80
                              ? 'text-amber-700'
                              : 'text-green-700'
                          }`}>
                          {(data.percentualGasto ?? 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg ${(data.percentualGasto ?? 0) > 100
                          ? 'bg-red-200'
                          : (data.percentualGasto ?? 0) > 80
                            ? 'bg-amber-200'
                            : 'bg-green-200'
                        }`}>
                        {(data.percentualGasto ?? 0) > 100 ? (
                          <AlertTriangle className={`h-6 w-6 ${(data.percentualGasto ?? 0) > 100 ? 'text-red-700' : 'text-amber-700'
                            }`} />
                        ) : (data.percentualGasto ?? 0) > 80 ? (
                          <TrendingUp className="h-6 w-6 text-amber-700" />
                        ) : (
                          <CheckCircle2 className="h-6 w-6 text-green-700" />
                        )}
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-white/50 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full transition-all ${(data.percentualGasto ?? 0) > 100
                              ? 'bg-red-600'
                              : (data.percentualGasto ?? 0) > 80
                                ? 'bg-amber-600'
                                : 'bg-green-600'
                            }`}
                          style={{ width: `${Math.min((data.percentualGasto ?? 0), 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Saldo Disponível / Estourado */}
                {data.totalOrcado !== undefined && data.totalRealizado !== undefined && (
                  <div className={`rounded-xl p-6 ${(data.totalOrcado - data.totalRealizado) < 0
                      ? 'bg-gradient-to-r from-red-50 to-red-100 border border-red-200'
                      : 'bg-gradient-to-r from-green-50 to-green-100 border border-green-200'
                    }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-700 mb-1">
                          {(data.totalOrcado - data.totalRealizado) < 0 ? 'Valor Estourado' : 'Saldo Disponível'}
                        </p>
                        <p className={`text-3xl font-bold ${(data.totalOrcado - data.totalRealizado) < 0 ? 'text-red-700' : 'text-green-700'
                          }`}>
                          {Math.abs(data.totalOrcado - data.totalRealizado).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                          })}
                        </p>
                      </div>
                      {(data.totalOrcado - data.totalRealizado) < 0 ? (
                        <TrendingDown className="h-12 w-12 text-red-600" />
                      ) : (
                        <TrendingUp className="h-12 w-12 text-green-600" />
                      )}
                    </div>
                  </div>
                )}

                {/* Tabela Comparativa */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Comparativo por Categoria
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Categoria
                          </th>
                          <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Orçado
                          </th>
                          <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Realizado
                          </th>
                          <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Saldo
                          </th>
                          <th className="text-center px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {(data.categorias ?? []).map((c) => {
                          const saldo = (c.saldo ?? 0);
                          const percentual = c.orcado && c.orcado > 0
                            ? ((c.realizado ?? 0) / c.orcado) * 100
                            : 0;
                          const isOverBudget = saldo < 0;
                          const isNearLimit = !isOverBudget && percentual > 80;

                          return (
                            <tr key={c.categoriaId} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4">
                                <span className="font-medium text-slate-900">{c.categoriaNome}</span>
                              </td>
                              <td className="px-6 py-4 text-right font-medium text-slate-700">
                                {(c.orcado ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                              </td>
                              <td className="px-6 py-4 text-right font-semibold text-slate-900">
                                {(c.realizado ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                              </td>
                              <td className={`px-6 py-4 text-right font-semibold ${isOverBudget ? 'text-red-600' : 'text-green-600'
                                }`}>
                                {saldo.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                              </td>
                              <td className="px-6 py-4 text-center">
                                {isOverBudget ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                    <AlertTriangle className="h-3 w-3" />
                                    Estourado
                                  </span>
                                ) : isNearLimit ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                    <AlertCircle className="h-3 w-3" />
                                    Atenção
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Normal
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mensagem informativa */}
                {data.categorias && data.categorias.length === 0 && (
                  <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
                    <FileText className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-600 mb-1 font-medium">Nenhuma categoria encontrada</p>
                    <p className="text-sm text-slate-500">Cadastre um orçamento para visualizar o comparativo.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
