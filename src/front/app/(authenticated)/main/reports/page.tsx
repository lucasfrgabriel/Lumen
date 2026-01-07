"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Button } from "@/app/components/ui/button";
import {
    BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import {
    TrendingUp, TrendingDown, Clock, CheckCircle2, AlertCircle,
    Package, DollarSign, FileText, Calendar,
    RefreshCw, BarChart3
} from "lucide-react";
import { api } from "@/app/lib/axios";
import { DatePreset, getDateRange, dateToInputString, parseLocalDate } from "@/app/lib/dateUtils";
import { Skeleton } from "@/app/components/ui/skeleton";
import { PermissionGuard } from "@/app/components/auth/PermissionGuard";

interface TarefasNoPrazoDTO {
    totalTarefas: number;
    tarefasNoPrazo: number;
    percentual: number;
}

interface TarefasAtrasadasDTO {
    totalTarefas: number;
    tarefasAtrasadas: number;
    percentual: number;
}

interface ObrasComTemplateDTO {
    totalObras: number;
    obrasComTemplate: number;
    percentual: number;
}

interface TaxaAtualizacaoTarefasDTO {
    totalTarefasAtribuidas: number;
    tarefasAtualizadas: number;
    percentual: number;
}

interface OcorrenciasPorObraDTO {
    obraId: number;
    obraNome: string;
    totalOcorrencias: number;
}

interface TempoAtendimentoRCDTO {
    tempoMedioDias: number;
    totalRequisicoes: number;
}

interface OrdensCompraEntreguesDTO {
    totalOrdensRecebidas: number;
    ordensEntreguesNoPrazo: number;
    percentual: number;
}

interface GiroEstoqueDTO {
    itemId: number;
    itemNome: string;
    giroEstoque: number;
    saidasPeriodo: number;
    estoqueMedio: number;
}

interface PercentualOrcamentoDTO {
    obraId: number;
    obraNome: string;
    valorOrcado: number;
    valorRealizado: number;
    percentualConsumido: number;
}

interface AderenciaFinanceiraCategoriaDTO {
    categoriaId: number;
    categoriaNome: string;
    valorOrcado: number;
    valorRealizado: number;
    diferenca: number;
    percentualAderencia: number;
}

interface ResumoGeralDTO {
    tarefasNoPrazo: TarefasNoPrazoDTO;
    tarefasAtrasadas: TarefasAtrasadasDTO;
    obrasComTemplate: ObrasComTemplateDTO;
    taxaAtualizacaoTarefas: TaxaAtualizacaoTarefasDTO;
    ocorrenciasPorObra: OcorrenciasPorObraDTO[];
    tempoAtendimentoRC: TempoAtendimentoRCDTO;
    ordensEntreguesPrazo: OrdensCompraEntreguesDTO;
    giroEstoque: GiroEstoqueDTO[];
    percentualOrcamento: PercentualOrcamentoDTO[];
    aderenciaFinanceiraCategoria: AderenciaFinanceiraCategoriaDTO[];
}

const CHART_COLORS = {
    primary: '#3b82f6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    purple: '#8b5cf6',
    teal: '#14b8a6',
};

export default function ReportsPage() {
    return (
        <PermissionGuard requiredPermission="/main/reports">
            <ReportsContent />
        </PermissionGuard>
    );
}

function ReportsContent() {
    const [resumo, setResumo] = useState<ResumoGeralDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [obraSelecionada, setObraSelecionada] = useState<string>("todas");
    const [obras, setObras] = useState<any[]>([]);
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();

    const [preset, setPreset] = useState<DatePreset>("este_mes");
    const [customStartStr, setCustomStartStr] = useState<string>("");
    const [customEndStr, setCustomEndStr] = useState<string>("");
    const [errorMsg, setErrorMsg] = useState<string>("");

    useEffect(() => {
        carregarObras();
    }, []);

    // Restaurar estado a partir da URL ao carregar
    useEffect(() => {
        const urlPreset = searchParams.get("preset") as DatePreset | null;
        const urlStart = searchParams.get("start_date");
        const urlEnd = searchParams.get("end_date");
        const urlObra = searchParams.get("obraId");

        if (urlObra) setObraSelecionada(urlObra);

        if (urlPreset && ["este_mes", "ultimos_90_dias", "ultimos_6_meses", "customizado"].includes(urlPreset)) {
            setPreset(urlPreset);
        }

        if (urlStart && urlEnd) {
            // Converter para inputs date (local)
            const s = new Date(urlStart);
            const e = new Date(urlEnd);
            if (!isNaN(s.getTime())) setCustomStartStr(dateToInputString(s));
            if (!isNaN(e.getTime())) setCustomEndStr(dateToInputString(e));
        } else if (!urlPreset) {
            // Default: este mês
            setPreset("este_mes");
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Recarrega automaticamente quando filtros mudam
    useEffect(() => {
        if (preset !== 'customizado') {
            // Para presets automáticos, recarrega imediatamente
            carregarResumo();
        } else if (preset === 'customizado' && customStartStr && customEndStr) {
            // Para customizado, só recarrega se ambas as datas estão definidas
            // Isso garante que mudanças de obra também disparem recarga
            carregarResumo();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [obraSelecionada, preset, customStartStr, customEndStr]);

    const carregarObras = async () => {
        try {
            const response = await api.get("/api/obras");
            setObras(response.data);
        } catch (error) {
            console.error("Erro ao carregar obras:", error);
        }
    };

    const carregarResumo = async () => {
        try {
            setLoading(true);
            // Calcula intervalo atual
            const customStart = customStartStr ? parseLocalDate(customStartStr) ?? undefined : undefined;
            const customEnd = customEndStr ? parseLocalDate(customEndStr) ?? undefined : undefined;
            const range = getDateRange(preset, new Date(), customStart, customEnd);

            // Atualiza URL (persistência/compartilhamento)
            const qp = new URLSearchParams(Array.from(searchParams.entries()));
            qp.set("preset", preset);
            qp.set("start_date", range.startIsoUtc);
            qp.set("end_date", range.endIsoUtc);
            if (obraSelecionada && obraSelecionada !== "todas") {
                qp.set("obraId", obraSelecionada);
            } else {
                qp.delete("obraId");
            }
            router.replace(`${pathname}?${qp.toString()}`);

            // Busca resumo-geral com intervalo (backend agora aceita dataInicio/dataFim para giro)
            const toLocalDateString = (d: Date) => {
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, '0');
                const dd = String(d.getDate()).padStart(2, '0');
                return `${y}-${m}-${dd}`;
            };
            const dataInicio = toLocalDateString(range.start);
            const dataFim = toLocalDateString(range.end);
            const paramsResumo = new URLSearchParams({ dataInicio, dataFim });
            if (obraSelecionada !== "todas") paramsResumo.set("obraId", obraSelecionada);
            const responseResumo = await api.get(`/api/relatorios/resumo-geral?${paramsResumo.toString()}`);
            setResumo(responseResumo.data);
        } catch (error) {
            console.error("Erro ao carregar resumo:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !resumo) {
        return (
            <div className="min-h-screen bg-white p-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-10 w-64" />
                        <Skeleton className="h-10 w-48" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <Skeleton key={i} className="h-32" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const indicadorIcon = (percentual: number, invertido = false) => {
        const isGood = invertido ? percentual < 50 : percentual >= 70;
        return isGood ? (
            <TrendingUp className="h-5 w-5 text-green-600" />
        ) : (
            <TrendingDown className="h-5 w-5 text-red-600" />
        );
    };

    const getPerformanceColor = (percentual: number, invertido = false) => {
        if (invertido) {
            if (percentual < 20) return "text-green-600 bg-green-50 border-green-200";
            if (percentual < 50) return "text-amber-600 bg-amber-50 border-amber-200";
            return "text-red-600 bg-red-50 border-red-200";
        }
        if (percentual >= 70) return "text-green-600 bg-green-50 border-green-200";
        if (percentual >= 50) return "text-amber-600 bg-amber-50 border-amber-200";
        return "text-red-600 bg-red-50 border-red-200";
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto p-8 space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                            <BarChart3 className="h-8 w-8 text-blue-600" />
                            Indicadores de Desempenho
                        </h1>
                        <p className="text-slate-600 mt-1">Acompanhamento de KPIs da gestão de obras</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Select value={obraSelecionada} onValueChange={setObraSelecionada}>
                            <SelectTrigger className="w-64">
                                <SelectValue placeholder="Selecione uma obra" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todas">Todas as Obras</SelectItem>
                                {obras.map((obra) => (
                                    <SelectItem key={obra.id} value={obra.id.toString()}>
                                        {obra.nome}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button onClick={carregarResumo} size="icon" variant="outline">
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Filtros de Tempo */}
                <div className="mt-2 grid grid-cols-1 lg:grid-cols-3 gap-3" aria-label="Filtros de período para relatórios">
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-slate-700" htmlFor="preset-select">Período</label>
                        <Select value={preset} onValueChange={(v) => { setErrorMsg(""); setPreset(v as DatePreset); }}>
                            <SelectTrigger id="preset-select" className="w-64" aria-label="Selecionar período">
                                <SelectValue placeholder="Selecione o período" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="este_mes">Este mês</SelectItem>
                                <SelectItem value="ultimos_90_dias">Últimos 90 dias</SelectItem>
                                <SelectItem value="ultimos_6_meses">Últimos 6 meses</SelectItem>
                                <SelectItem value="customizado">Período customizado</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {preset === 'customizado' && (
                        <div className="flex items-center gap-2 lg:col-span-2" role="group" aria-label="Selecionar intervalo de datas">
                            <div className="flex items-center gap-2">
                                <label className="text-sm text-slate-700" htmlFor="start-date">Início</label>
                                <input
                                    id="start-date"
                                    type="date"
                                    className="border rounded px-2 py-1"
                                    value={customStartStr}
                                    max={dateToInputString(new Date())}
                                    onChange={(e) => setCustomStartStr(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="text-sm text-slate-700" htmlFor="end-date">Fim</label>
                                <input
                                    id="end-date"
                                    type="date"
                                    className="border rounded px-2 py-1"
                                    value={customEndStr}
                                    max={dateToInputString(new Date())}
                                    onChange={(e) => setCustomEndStr(e.target.value)}
                                />
                            </div>
                            <Button
                                className="ml-2"
                                onClick={() => {
                                    setErrorMsg("");
                                    const s = customStartStr ? parseLocalDate(customStartStr) : null;
                                    const e = customEndStr ? parseLocalDate(customEndStr) : null;
                                    if (!s || !e) {
                                        setErrorMsg("Selecione início e fim válidos.");
                                        return;
                                    }
                                    if (e.getTime() < s.getTime()) {
                                        setErrorMsg("Fim não pode ser anterior ao início.");
                                        return;
                                    }
                                    // Executa consulta apenas quando usuário clica em Aplicar
                                    carregarResumo();
                                }}
                                disabled={!customStartStr || !customEndStr}
                                aria-disabled={!customStartStr || !customEndStr}
                            >
                                Aplicar
                            </Button>
                            {errorMsg && (
                                <span className="text-red-600 text-sm ml-3" role="alert">{errorMsg}</span>
                            )}
                        </div>
                    )}
                </div>

                {/* Indicadores de Execução */}
                <section>
                    <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-600" />
                        Execução e Cronograma
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Tarefas no Prazo */}
                        <Card className={`border-2 ${getPerformanceColor(resumo.tarefasNoPrazo.percentual)}`}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center justify-between">
                                    Tarefas no Prazo
                                    {indicadorIcon(resumo.tarefasNoPrazo.percentual)}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold">
                                    {resumo.tarefasNoPrazo.percentual.toFixed(1)}%
                                </div>
                                <p className="text-xs text-slate-600 mt-1">
                                    {resumo.tarefasNoPrazo.tarefasNoPrazo} de {resumo.tarefasNoPrazo.totalTarefas} tarefas
                                </p>
                                <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-current rounded-full transition-all"
                                        style={{ width: `${resumo.tarefasNoPrazo.percentual}%` }}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Tarefas Atrasadas */}
                        <Card className={`border-2 ${getPerformanceColor(resumo.tarefasAtrasadas.percentual, true)}`}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center justify-between">
                                    Índice de Atrasos
                                    {indicadorIcon(resumo.tarefasAtrasadas.percentual, true)}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold">
                                    {resumo.tarefasAtrasadas.percentual.toFixed(1)}%
                                </div>
                                <p className="text-xs text-slate-600 mt-1">
                                    {resumo.tarefasAtrasadas.tarefasAtrasadas} de {resumo.tarefasAtrasadas.totalTarefas} tarefas
                                </p>
                                <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-current rounded-full transition-all"
                                        style={{ width: `${resumo.tarefasAtrasadas.percentual}%` }}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Taxa de Atualização */}
                        <Card className={`border-2 ${getPerformanceColor(resumo.taxaAtualizacaoTarefas.percentual)}`}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center justify-between">
                                    Atualização em Campo
                                    {indicadorIcon(resumo.taxaAtualizacaoTarefas.percentual)}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold">
                                    {resumo.taxaAtualizacaoTarefas.percentual.toFixed(1)}%
                                </div>
                                <p className="text-xs text-slate-600 mt-1">
                                    {resumo.taxaAtualizacaoTarefas.tarefasAtualizadas} de {resumo.taxaAtualizacaoTarefas.totalTarefasAtribuidas} tarefas
                                </p>
                                <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-current rounded-full transition-all"
                                        style={{ width: `${resumo.taxaAtualizacaoTarefas.percentual}%` }}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {/* Ocorrências por Obra */}
                {resumo.ocorrenciasPorObra.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 text-orange-600" />
                                Ocorrências por Obra
                            </CardTitle>
                            <CardDescription>Total de ocorrências registradas em cada obra</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={resumo.ocorrenciasPorObra.slice(0, 10)}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis
                                        dataKey="obraNome"
                                        angle={-45}
                                        textAnchor="end"
                                        height={100}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="totalOcorrencias" fill={CHART_COLORS.warning} radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )}
                {resumo.ocorrenciasPorObra.length === 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Ocorrências por Obra</CardTitle>
                            <CardDescription>Sem dados para o período selecionado</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="text-slate-600">Nenhum registro encontrado neste intervalo.</div>
                        </CardContent>
                    </Card>
                )}

                {/* Indicadores de Logística */}
                <section>
                    <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <Package className="h-5 w-5 text-blue-600" />
                        Logística e Suprimentos
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Tempo Atendimento RC */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Clock className="h-5 w-5 text-blue-600" />
                                    Tempo Médio de Atendimento RC
                                </CardTitle>
                                <CardDescription>Intervalo entre requisição e ordem de compra</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-blue-600">
                                    {resumo.tempoAtendimentoRC.tempoMedioDias.toFixed(1)} dias
                                </div>
                                <p className="text-sm text-slate-600 mt-2">
                                    Baseado em {resumo.tempoAtendimentoRC.totalRequisicoes} requisições
                                </p>
                            </CardContent>
                        </Card>

                        {/* OCs Entregues no Prazo */}
                        <Card className={`border-2 ${getPerformanceColor(resumo.ordensEntreguesPrazo.percentual)}`}>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center justify-between">
                                    <span className="flex items-center gap-2">
                                        <CheckCircle2 className="h-5 w-5" />
                                        OCs Entregues no Prazo
                                    </span>
                                    {indicadorIcon(resumo.ordensEntreguesPrazo.percentual)}
                                </CardTitle>
                                <CardDescription>Confiabilidade de fornecedores</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold">
                                    {resumo.ordensEntreguesPrazo.percentual.toFixed(1)}%
                                </div>
                                <p className="text-sm text-slate-600 mt-2">
                                    {resumo.ordensEntreguesPrazo.ordensEntreguesNoPrazo} de {resumo.ordensEntreguesPrazo.totalOrdensRecebidas} ordens
                                </p>
                                <div className="mt-4 h-3 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-current rounded-full transition-all"
                                        style={{ width: `${resumo.ordensEntreguesPrazo.percentual}%` }}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {/* Indicadores Financeiros */}
                <section>
                    <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-blue-600" />
                        Desempenho Financeiro
                    </h2>

                    {/* Percentual do Orçamento */}
                    {resumo.percentualOrcamento.length > 0 && (
                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle>Percentual do Orçamento Consumido</CardTitle>
                                <CardDescription>Avanço financeiro por obra</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={resumo.percentualOrcamento}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis
                                            dataKey="obraNome"
                                            angle={-45}
                                            textAnchor="end"
                                            height={100}
                                            tick={{ fontSize: 12 }}
                                        />
                                        <YAxis />
                                        <Tooltip formatter={(value) => `${value}%`} />
                                        <Bar dataKey="percentualConsumido" fill={CHART_COLORS.teal} radius={[8, 8, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}
                    {resumo.percentualOrcamento.length === 0 && (
                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle>Percentual do Orçamento Consumido</CardTitle>
                                <CardDescription>Sem dados para o período selecionado</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-slate-600">Nenhum registro encontrado neste intervalo.</div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Aderência Financeira por Categoria */}
                    {resumo.aderenciaFinanceiraCategoria.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Aderência Financeira por Categoria</CardTitle>
                                <CardDescription>Comparação entre orçado e realizado</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                    {resumo.aderenciaFinanceiraCategoria.map((cat) => {
                                        const isOverBudget = cat.diferenca > 0;
                                        return (
                                            <div key={cat.categoriaId} className="border-b border-slate-200 pb-4 last:border-0">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="font-semibold text-slate-900">{cat.categoriaNome}</h4>
                                                    <div className="flex items-center gap-2">
                                                        {isOverBudget ? (
                                                            <AlertCircle className="h-4 w-4 text-red-600" />
                                                        ) : (
                                                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                        )}
                                                        <span className={`text-sm font-bold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                                                            {cat.percentualAderencia.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                                                    <div>
                                                        <span className="text-slate-600">Orçado:</span>
                                                        <div className="font-semibold">R$ {cat.valorOrcado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                                                    </div>
                                                    <div>
                                                        <span className="text-slate-600">Realizado:</span>
                                                        <div className="font-semibold">R$ {cat.valorRealizado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                                                    </div>
                                                    <div>
                                                        <span className="text-slate-600">Diferença:</span>
                                                        <div className={`font-semibold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                                                            {isOverBudget ? '+' : ''}R$ {cat.diferenca.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all ${cat.percentualAderencia > 100 ? 'bg-red-600' : 'bg-green-600'
                                                            }`}
                                                        style={{ width: `${Math.min(cat.percentualAderencia, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                    {resumo.aderenciaFinanceiraCategoria.length === 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Aderência Financeira por Categoria</CardTitle>
                                <CardDescription>Sem dados para o período selecionado</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-slate-600">Nenhum registro encontrado neste intervalo.</div>
                            </CardContent>
                        </Card>
                    )}
                </section>
            </div>
        </div>
    );
}
