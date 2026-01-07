"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/app/components/ui/button";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/app/components/ui/select";
import { Skeleton } from "@/app/components/ui/skeleton";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { FileText, Search, Upload, Package2, Calendar, TrendingUp, Plus, ShoppingCart, CheckCircle, XCircle, ChevronDown, ChevronUp, Eye, EyeOff, ClipboardList, Building2 } from "lucide-react";
import { getOrdensCompra, updateOrdemCompra, uploadAnexoOrdemCompra, getRequisicoesAprovadasSemOrdem, getRequisicoes, aprovarRequisicao, rejeitarRequisicao, getRequisicaoById, createOrdemCompra, createMultiOrdemCompra, getFornecedores, updatePrecosOrdemCompra, updateItensFornecedorPreco, type OrdemCompra, type RequisicaoCompra, type Fornecedor } from "@/app/lib/api/logistica";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogMain, DialogFooter, DialogClose } from "@/app/components/ui/dialog";
import { formatError } from "@/app/lib/axios";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// Helper para formatar datas locais (YYYY-MM-DD) sem sofrer deslocamento de timezone
function formatLocalDate(dateStr?: string) {
  if (!dateStr) return "-";
  // Espera padrão YYYY-MM-DD
  const parts = dateStr.split("-");
  if (parts.length !== 3) {
    // fallback usando Date apenas se formato inesperado
    try { return new Date(dateStr).toLocaleDateString("pt-BR"); } catch { return dateStr; }
  }
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

// Helper para retornar cores e label de cada status
function getStatusConfig(status: string) {
  const configs: Record<string, { bg: string; text: string; border: string; label: string; icon?: any }> = {
    SOLICITADA: {
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-300',
      label: 'Solicitada'
    },
    APROVADA: {
      bg: 'bg-blue-100',
      text: 'text-blue-700',
      border: 'border-blue-300',
      label: 'Aprovada'
    },
    EM_TRANSITO: {
      bg: 'bg-purple-100',
      text: 'text-purple-700',
      border: 'border-purple-300',
      label: 'Em Trânsito'
    },
    RECEBIDA_PARCIALMENTE: {
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      border: 'border-amber-300',
      label: 'Recebida Parcialmente'
    },
    RECEBIDA: {
      bg: 'bg-green-100',
      text: 'text-green-700',
      border: 'border-green-300',
      label: 'Recebida'
    },
    CANCELADA: {
      bg: 'bg-red-100',
      text: 'text-red-700',
      border: 'border-red-300',
      label: 'Cancelada'
    }
  };
  return configs[status] || configs.SOLICITADA;
}

export default function PurchaseOrdersPage() {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const [ordens, setOrdens] = useState<OrdemCompra[]>([]);
  const [requisicoes, setRequisicoes] = useState<RequisicaoCompra[]>([]);
  const [requisicoesAprovadas, setRequisicoesAprovadas] = useState<RequisicaoCompra[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingRequisicoes, setLoadingRequisicoes] = useState(false);
  const [updating, setUpdating] = useState<number | null>(null);
  const [actioningId, setActioningId] = useState<number | null>(null);
  const [requisicoesExpanded, setRequisicoesExpanded] = useState(false); // inicia compactado conforme requisito
  const [aprovadasExpanded, setAprovadasExpanded] = useState(false); // seção de aprovadas também inicia compactada
  const [expandedRequisicoes, setExpandedRequisicoes] = useState<Record<number, boolean>>({});
  const [detalhesRequisicoes, setDetalhesRequisicoes] = useState<Record<number, RequisicaoCompra>>({});
  const [loadingDetalhes, setLoadingDetalhes] = useState<Record<number, boolean>>({});
  // Modal criação ordem
  const [creatingForReqId, setCreatingForReqId] = useState<number | null>(null);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [fornecedorId, setFornecedorId] = useState<number | null>(null);
  const [multiFornecedorIds, setMultiFornecedorIds] = useState<number[]>([]); // seleção múltipla para criação multi
  const [multiMode, setMultiMode] = useState(false); // alterna entre criação single e multi
  const [dataPrevistaEntrega, setDataPrevistaEntrega] = useState<string>("");
  const [submittingOrdem, setSubmittingOrdem] = useState(false);
  const [modalReqDetalhe, setModalReqDetalhe] = useState<RequisicaoCompra | null>(null);
  const [observacoes, setObservacoes] = useState<string>("");
  const [expandedOCs, setExpandedOCs] = useState<Record<number, boolean>>({});
  const [priceEdits, setPriceEdits] = useState<Record<number, Record<number, string>>>({}); // ordemId -> itemId -> valor
  const [savingPrices, setSavingPrices] = useState<Record<number, boolean>>({});
  const [itemFornecedorEdits, setItemFornecedorEdits] = useState<Record<number, Record<number, number | null>>>({}); // ordemId -> itemId -> fornecedorId
  // Resumo de status (exclui rascunhos que não devem aparecer na listagem)
  const resumoStatus = useMemo(() => {
    const counts: Record<string, number> = { PENDENTE: 0, APROVADA: 0, REJEITADA: 0 };
    const requisicoesList = Array.isArray(requisicoes) ? requisicoes : [];
    requisicoesList.forEach(r => {
      if (r.status === 'RASCUNHO') return;
      if (counts[r.status] !== undefined) counts[r.status]++;
    });
    return counts;
  }, [requisicoes]);

  // Lista visível ordenada: sem rascunhos e da mais recente para a mais antiga (usa createdAt)
  const requisicoesVisiveis = useMemo(() => {
    const requisicoesList = Array.isArray(requisicoes) ? requisicoes : [];
    console.log('🔍 Processando requisições visíveis:', {
      total: requisicoesList.length,
      requisicoes: requisicoesList.map(r => ({ id: r.id, status: r.status }))
    });
    const filtradas = requisicoesList
      .filter(r => r.status !== 'RASCUNHO')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    console.log('✅ Requisições visíveis (sem rascunhos):', filtradas.length);
    return filtradas;
  }, [requisicoes]);

  const fetchRequisicoes = async () => {
    try {
      setLoadingRequisicoes(true);
      const data = await getRequisicoes();
      console.log('📋 Requisições recebidas do backend:', data);
      const requisicoesList = Array.isArray(data) ? data : [];
      console.log('📋 Total de requisições:', requisicoesList.length);
      setRequisicoes(requisicoesList);
    } catch (e: any) {
      console.error('❌ Erro ao buscar requisições:', e);
      toast.error(formatError(e, "Erro ao buscar requisições"));
      setRequisicoes([]);
    } finally {
      setLoadingRequisicoes(false);
    }
  };

  const fetchRequisicoesAprovadas = async () => {
    try {
      const data = await getRequisicoesAprovadasSemOrdem();
      setRequisicoesAprovadas(Array.isArray(data) ? data : []);
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao buscar requisições aprovadas"));
      setRequisicoesAprovadas([]);
    }
  };

  const fetchFornecedores = async () => {
    try {
      const data = await getFornecedores();
      setFornecedores(data);
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao buscar fornecedores"));
    }
  };

  useEffect(() => {
    fetchRequisicoes();
    fetchRequisicoesAprovadas();
  }, []);

  const handleAprovar = async (id: number) => {
    try {
      setActioningId(id);
      await aprovarRequisicao(id);
      toast.success("Requisição aprovada com sucesso!");
      await fetchRequisicoes();
      await fetchRequisicoesAprovadas();
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao aprovar requisição"));
    } finally {
      setActioningId(null);
    }
  };

  const handleRejeitar = async (id: number) => {
    try {
      setActioningId(id);
      await rejeitarRequisicao(id);
      toast.success("Requisição rejeitada");
      await fetchRequisicoes();
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao rejeitar requisição"));
    } finally {
      setActioningId(null);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const data = await getOrdensCompra({ fornecedor: filter });
      setOrdens(Array.isArray(data) ? data : []);
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao buscar ordens de compra"));
      setOrdens([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      setUpdating(id);
      await updateOrdemCompra(id, { status });
      toast.success("Status atualizado com sucesso!");
      handleSearch();
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao atualizar status"));
    } finally {
      setUpdating(null);
    }
  };

  const handleFileUpload = async (id: number, file: File) => {
    try {
      setUpdating(id);
      await uploadAnexoOrdemCompra(id, file);
      toast.success("Anexo enviado com sucesso!");
      handleSearch();
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao enviar anexo"));
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { text: string; color: string }> = {
      RASCUNHO: { text: "Rascunho", color: "bg-gray-100 text-gray-700" },
      PENDENTE: { text: "Pendente", color: "bg-yellow-100 text-yellow-700" },
      APROVADA: { text: "Aprovada", color: "bg-green-100 text-green-700" },
      REJEITADA: { text: "Rejeitada", color: "bg-red-100 text-red-700" },
      ATENDIDA: { text: "Atendida", color: "bg-blue-100 text-blue-700" },
    };
    const badge = badges[status] || { text: status, color: "bg-gray-100 text-gray-700" };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-600" />
              Ordens de Compra
            </h1>
            <p className="text-sm text-slate-600 mt-1">Gerencie requisições, fornecedores e ordens de compra</p>

            {/* Legenda de Status */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Status:</span>
              {['SOLICITADA', 'APROVADA', 'EM_TRANSITO', 'RECEBIDA_PARCIALMENTE', 'RECEBIDA', 'CANCELADA'].map(status => {
                const config = getStatusConfig(status);
                return (
                  <div
                    key={status}
                    className={`inline-flex items-center px-2 py-0.5 rounded ${config.bg} ${config.text} ${config.border} border font-semibold text-xs`}
                  >
                    {config.label}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-9 px-3 text-xs flex items-center gap-1"
              onClick={() => {
                fetchRequisicoes();
                fetchRequisicoesAprovadas();
                toast.success("Requisições atualizadas!");
              }}
            >
              <Package2 className="h-4 w-4" />
              Atualizar
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-9 px-3 text-xs flex items-center gap-1"
              onClick={() => router.push('/main/logistics/fornecedores')}
            >
              <Building2 className="h-4 w-4" />
              Fornecedores
            </Button>
          </div>
        </div>

        {/* Gerenciamento de Requisições */}
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 flex items-center relative">{/* removida divisória (border) */}
            <div className="flex items-center gap-3">
              <ClipboardList className="h-6 w-6 text-blue-600" />
              <h2 className="text-lg font-semibold text-slate-900 whitespace-nowrap">Requisições de Compra</h2>
            </div>
            {!requisicoesExpanded && !loadingRequisicoes && (
              <div className="flex items-center gap-2 ml-3 text-xs">
                {resumoStatus.PENDENTE > 0 && (
                  <span className="px-2 py-0.5 rounded-full font-medium whitespace-nowrap bg-yellow-100 text-yellow-700">
                    {resumoStatus.PENDENTE} Pendentes
                  </span>
                )}
                {resumoStatus.APROVADA > 0 && (
                  <span className="px-2 py-0.5 rounded-full font-medium whitespace-nowrap bg-green-100 text-green-700">
                    {resumoStatus.APROVADA} Aprovadas
                  </span>
                )}
                {resumoStatus.REJEITADA > 0 && (
                  <span className="px-2 py-0.5 rounded-full font-medium whitespace-nowrap bg-red-100 text-red-700">
                    {resumoStatus.REJEITADA} Rejeitadas
                  </span>
                )}
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              aria-label={requisicoesExpanded ? "Compactar" : "Expandir"}
              onClick={() => setRequisicoesExpanded(!requisicoesExpanded)}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:ring-2 focus:ring-blue-500"
            >
              {requisicoesExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
          {requisicoesExpanded && (
            <p className="px-4 pt-2 mb-4 text-sm text-slate-600">Aprove ou rejeite requisições pendentes</p>
          )}
          {requisicoesExpanded && (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">ID</th>
                    <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">Solicitante</th>
                    <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">Data Necessidade</th>
                    <th className="py-3 px-6 text-left text-xs font-semibold text-slate-700 uppercase">Status</th>
                    <th className="py-3 px-6 text-center text-xs font-semibold text-slate-700 uppercase">Detalhes</th>
                    <th className="py-3 px-6 text-center text-xs font-semibold text-slate-700 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingRequisicoes ? (
                    <tr>
                      <td colSpan={6} className="py-8 px-6">
                        <Skeleton className="h-12 w-full" />
                      </td>
                    </tr>
                  ) : requisicoesVisiveis.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        Nenhuma requisição encontrada
                      </td>
                    </tr>
                  ) : (
                    requisicoesVisiveis.map((req) => (
                      <React.Fragment key={req.id}>
                        <tr className="hover:bg-slate-50/50">
                          <td className="py-4 px-6 text-sm font-medium text-slate-900 align-top">#{req.id}</td>
                          <td className="py-4 px-6 text-sm text-slate-600 align-top">{(req as any).solicitante?.nome || req.solicitante?.name || "-"}</td>
                          <td className="py-4 px-6 text-sm text-slate-600 align-top">{formatLocalDate(req.dataNecessidade)}</td>
                          <td className="py-4 px-6 align-top">{getStatusBadge(req.status)}</td>
                          <td className="py-4 px-6 text-center align-top">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={async () => {
                                const willExpand = !expandedRequisicoes[req.id];
                                setExpandedRequisicoes(prev => ({ ...prev, [req.id]: willExpand }));
                                if (willExpand && !detalhesRequisicoes[req.id]) {
                                  setLoadingDetalhes(prev => ({ ...prev, [req.id]: true }));
                                  try {
                                    const full = await getRequisicaoById(req.id);
                                    setDetalhesRequisicoes(prev => ({ ...prev, [req.id]: full }));
                                  } catch (e: any) {
                                    toast.error(formatError(e, "Erro ao carregar detalhes"));
                                  } finally {
                                    setLoadingDetalhes(prev => ({ ...prev, [req.id]: false }));
                                  }
                                }
                              }}
                              className="h-7 px-2 text-xs flex items-center gap-1"
                            >
                              {expandedRequisicoes[req.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              {expandedRequisicoes[req.id] ? "Ocultar" : "Ver"}
                            </Button>
                          </td>
                          <td className="py-4 px-6">
                            {req.status === "PENDENTE" && (
                              <div className="flex gap-2 justify-center">
                                <Button
                                  size="sm"
                                  onClick={() => handleAprovar(req.id)}
                                  disabled={actioningId === req.id}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Aprovar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleRejeitar(req.id)}
                                  disabled={actioningId === req.id}
                                  className="hover:bg-red-50 hover:text-red-700"
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Rejeitar
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                        {expandedRequisicoes[req.id] && (
                          <tr key={"details-" + req.id} className="bg-slate-50/40">
                            <td colSpan={6} className="px-6 pb-6 pt-0">
                              <div className="mt-2 grid gap-4 md:grid-cols-3 text-sm">
                                <div>
                                  <p className="text-xs font-medium text-slate-500 uppercase">Destino</p>
                                  <p className="mt-0.5 text-slate-700">{req.obraDestino?.nome || "Estoque Central"}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-slate-500 uppercase">Justificativa</p>
                                  <p className="mt-0.5 text-slate-700 whitespace-pre-line break-words">{req.justificativa || "-"}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-slate-500 uppercase">Itens</p>
                                  {loadingDetalhes[req.id] ? (
                                    <div className="mt-1"><Skeleton className="h-10 w-full" /></div>
                                  ) : detalhesRequisicoes[req.id]?.itens && detalhesRequisicoes[req.id]!.itens!.length > 0 ? (
                                    <ul className="mt-0.5 space-y-1 max-h-48 overflow-y-auto pr-1">
                                      {detalhesRequisicoes[req.id]!.itens!.map((it, idx) => (
                                        <li key={it.id ?? idx} className="flex justify-between gap-2">
                                          <span className="text-slate-700 truncate">{it.item?.nome || it.item?.name || `Item ${it.item?.id || it.itemId}`}</span>
                                          <span className="text-slate-500">x {it.quantidade}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className="mt-0.5 text-slate-500">Nenhum item listado</p>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Requisições Aprovadas (colapsável) */}
        {requisicoesAprovadas.length > 0 && (
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden mb-6">{/* mb-6 evita grudar na tabela de ordens */}
            <div className="px-4 py-3 flex items-center relative">
              <div className="flex items-center gap-3">
                <ShoppingCart className="h-6 w-6 text-blue-600" />
                <h3 className="text-base font-semibold text-slate-900 whitespace-nowrap">Requisições Aprovadas</h3>
                {!aprovadasExpanded && (
                  <span className="px-2 py-0.5 rounded-full font-medium text-xs bg-blue-100 text-blue-700 whitespace-nowrap">
                    {requisicoesAprovadas.length} aguardando ordem
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={aprovadasExpanded ? "Compactar" : "Expandir"}
                onClick={() => setAprovadasExpanded(prev => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:ring-2 focus:ring-blue-500"
              >
                {aprovadasExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </div>
            {aprovadasExpanded && (
              <p className="px-4 pt-2 mb-4 text-sm text-slate-600">Estas requisições foram aprovadas e aguardam criação de ordem de compra</p>
            )}
            {aprovadasExpanded && (
              <div className="px-4 pb-6">{/* pb-6 reforça espaço inferior */}
                {loadingRequisicoes ? (
                  <Skeleton className="h-24 w-full" />
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {requisicoesAprovadas.map(req => (
                      <div key={req.id} className="group border border-blue-200 rounded-lg p-3 bg-gradient-to-br from-white to-blue-50/40 hover:shadow-sm transition-shadow">
                        <div className="flex items-start gap-2 mb-1.5">
                          <div className="space-y-0.5 flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 flex items-center gap-1 leading-tight">
                              <span className="text-blue-700">#{req.id}</span>
                              <span className="text-slate-500 font-normal">/ {req.solicitante?.name || (req as any).solicitante?.nome || 'Solicitante'}</span>
                            </p>
                            <p className="text-[11px] text-slate-500">Necessidade: {formatLocalDate(req.dataNecessidade)}</p>
                          </div>
                          <Button
                            size="sm"
                            className="h-5 px-1.5 text-[10px] leading-none bg-blue-600/90 hover:bg-blue-600 rounded-md shadow-sm flex items-center gap-0.5 flex-shrink-0 w-auto"
                            onClick={async () => {
                              setCreatingForReqId(req.id);
                              setFornecedorId(null);
                              setDataPrevistaEntrega("");
                              setObservacoes("");
                              setModalReqDetalhe(null);
                              if (fornecedores.length === 0) fetchFornecedores();
                              try {
                                const full = await getRequisicaoById(req.id);
                                setModalReqDetalhe(full);
                              } catch (e: any) {
                                toast.error(formatError(e, 'Erro ao carregar itens da requisição'));
                              }
                            }}
                          >
                            <Plus className="h-3 w-3" />
                            <span className="mt-[1px]">Ordem</span>
                          </Button>
                        </div>
                        {req.justificativa ? (
                          <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">{req.justificativa}</p>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">Sem justificativa</p>
                        )}
                        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                          <span className="truncate max-w-[60%]" title={req.obraDestino?.nome || 'Estoque Central'}>{req.obraDestino?.nome || 'Estoque Central'}</span>
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium text-[10px]">Aprovada</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Modal Criar Ordem */}
        <Dialog open={creatingForReqId !== null} onOpenChange={(open) => !open && setCreatingForReqId(null)}>
          <DialogContent className="max-w-md p-0">
            <DialogHeader>
              <DialogTitle>Nova Ordem de Compra</DialogTitle>
            </DialogHeader>
            <DialogMain className="p-6 space-y-4">
              {creatingForReqId && (
                <div className="space-y-4">
                  <div className="text-sm text-slate-600">
                    Gerar ordem para requisição <span className="font-semibold text-blue-700">#{creatingForReqId}</span>
                  </div>
                  {modalReqDetalhe && modalReqDetalhe.itens && modalReqDetalhe.itens.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-slate-700">Itens da Requisição</p>
                      <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-md bg-white">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="py-1.5 px-2 text-left font-semibold text-slate-700">Item</th>
                              <th className="py-1.5 px-2 text-center font-semibold text-slate-700">Qtd</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {modalReqDetalhe.itens.map(it => (
                              <tr key={it.id}>
                                <td className="py-1.5 px-2 truncate" title={it.item?.nome || it.item?.name}>{it.item?.nome || it.item?.name || `Item ${it.item?.id || it.itemId}`}</td>
                                <td className="py-1.5 px-2 text-center">{it.quantidade}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-700">{multiMode ? 'Fornecedores (múltiplos)' : 'Fornecedor'}</label>
                      <button
                        type="button"
                        onClick={() => { setMultiMode(m => !m); setMultiFornecedorIds([]); setFornecedorId(null); }}
                        className="text-[10px] px-2 py-1 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-600"
                      >
                        {multiMode ? 'Modo Único' : 'Modo Multi'}
                      </button>
                    </div>
                    {multiMode ? (
                      <div className="max-h-40 overflow-y-auto border border-slate-300 rounded-md p-2 space-y-1 bg-white">
                        {fornecedores.length === 0 && <p className="text-[11px] text-slate-400">Nenhum fornecedor</p>}
                        {fornecedores.map(f => {
                          const checked = multiFornecedorIds.includes(f.id);
                          return (
                            <label key={f.id} className="flex items-center gap-2 text-xs cursor-pointer">
                              <input
                                type="checkbox"
                                className="accent-blue-600"
                                checked={checked}
                                onChange={() => {
                                  setMultiFornecedorIds(prev => checked ? prev.filter(id => id !== f.id) : [...prev, f.id]);
                                }}
                              />
                              <span className="truncate" title={f.nomeFantasia || f.razaoSocial}>{f.nomeFantasia || f.razaoSocial || f.id}</span>
                            </label>
                          );
                        })}
                        <p className="text-[10px] text-slate-400 mt-1">Selecione 2+ para criar ordem multi-fornecedor.</p>
                      </div>
                    ) : (
                      <select
                        value={fornecedorId ?? ''}
                        onChange={(e) => setFornecedorId(e.target.value ? Number(e.target.value) : null)}
                        className="w-full h-10 text-sm border border-slate-300 rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="" disabled>Selecione...</option>
                        {fornecedores.map(f => (
                          <option key={f.id} value={f.id}>{f.nomeFantasia || f.razaoSocial || f.id}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-700">Data Prevista Entrega</label>
                    <input
                      type="date"
                      value={dataPrevistaEntrega}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDataPrevistaEntrega(e.target.value)}
                      className="w-full h-10 text-sm border border-slate-300 rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-700">Observações (opcional)</label>
                    <textarea
                      rows={3}
                      value={observacoes}
                      onChange={(e) => setObservacoes(e.target.value)}
                      maxLength={1000}
                      placeholder="Anotações internas, condições de pagamento, etc."
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <p className="text-[11px] text-slate-400">Máx 1000 caracteres.</p>
                  </div>
                </div>
              )}
            </DialogMain>
            <DialogFooter className="px-6 pb-6 flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="outline" size="sm" disabled={submittingOrdem}>Cancelar</Button>
              </DialogClose>
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
                disabled={submittingOrdem || !dataPrevistaEntrega || !creatingForReqId || (!multiMode && !fornecedorId) || (multiMode && multiFornecedorIds.length === 0)}
                onClick={async () => {
                  if (!creatingForReqId || !dataPrevistaEntrega) return;
                  const isoDate = dataPrevistaEntrega + 'T00:00:00';
                  try {
                    setSubmittingOrdem(true);
                    if (multiMode) {
                      if (multiFornecedorIds.length === 1) {
                        await createOrdemCompra({ requisicaoId: creatingForReqId, fornecedorId: multiFornecedorIds[0], dataPrevistaEntrega: isoDate, observacoes: observacoes || undefined });
                      } else {
                        await createMultiOrdemCompra({ requisicaoId: creatingForReqId, fornecedorIds: multiFornecedorIds, dataPrevistaEntrega: isoDate, observacoes: observacoes || undefined });
                      }
                    } else if (fornecedorId) {
                      await createOrdemCompra({ requisicaoId: creatingForReqId, fornecedorId, dataPrevistaEntrega: isoDate, observacoes: observacoes || undefined });
                    }
                    toast.success('Ordem criada com sucesso');
                    setCreatingForReqId(null);
                    setObservacoes("");
                    setFornecedorId(null);
                    setMultiFornecedorIds([]);
                    // Recarrega listas
                    await fetchRequisicoesAprovadas();
                    await handleSearch();
                  } catch (e: any) {
                    toast.error(formatError(e, 'Erro ao criar ordem'));
                  } finally {
                    setSubmittingOrdem(false);
                  }
                }}
              >
                {submittingOrdem ? 'Criando...' : multiMode ? (multiFornecedorIds.length > 1 ? 'Criar Multi-Ordem' : 'Criar Ordem') : 'Criar Ordem'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">
                Buscar Ordem
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  name="buscar"
                  placeholder="Buscar por nº, fornecedor ou obra..."
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full h-11 pl-10 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <Button
              type="button"
              onClick={handleSearch}
              disabled={loading}
              className="h-11 px-6 bg-blue-600 hover:bg-blue-700 whitespace-nowrap flex-shrink-0 w-fit"
            >
              <Search className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{loading ? "Buscando..." : "Buscar"}</span>
            </Button>
          </div>
        </div>

        {/* Tabela de Ordens */}
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-slate-300">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wide w-20">OC</th>
                  <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wide min-w-[180px]">Fornecedor(es)</th>
                  <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wide min-w-[140px]">Destino</th>
                  <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wide min-w-[160px]">Status</th>
                  <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wide w-32">Entrega</th>
                  <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wide min-w-[200px]">Observações</th>
                  <th className="py-3 px-4 text-center text-xs font-bold text-slate-800 uppercase tracking-wide w-24">Itens</th>
                  <th className="py-3 px-4 text-center text-xs font-bold text-slate-800 uppercase tracking-wide w-32">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 px-6">
                      <div className="space-y-3">
                        <Skeleton className="h-14 w-full" />
                        <Skeleton className="h-14 w-full" />
                        <Skeleton className="h-14 w-full" />
                      </div>
                    </td>
                  </tr>
                ) : ordens.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <Package2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">
                        {filter ? "Nenhuma ordem encontrada" : "Faça uma busca para listar ordens de compra"}
                      </p>
                      <p className="text-sm text-slate-400 mt-1">
                        {filter ? "Tente ajustar os termos de busca" : "Use os filtros acima para buscar"}
                      </p>
                    </td>
                  </tr>
                ) : (
                  ordens.map((oc) => (
                    <React.Fragment key={oc.id}>
                      <tr className="hover:bg-blue-50/30 transition-colors border-b border-slate-200">
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-xs shadow-sm">
                            #{oc.id}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-start gap-2">
                            <TrendingUp className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                            {oc.fornecedores && oc.fornecedores.length > 0 ? (
                              <div className="text-xs space-y-1">
                                {oc.fornecedores.map(f => (
                                  <div key={f.id} className="flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded">
                                    <span className="font-medium text-slate-700">{f.nomeFantasia || f.razaoSocial || f.id}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="font-medium text-slate-800 text-sm">{(oc.fornecedor as any).nomeFantasia || (oc.fornecedor as any).razaoSocial || (oc.fornecedor as any).nome || oc.fornecedor.id}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-3.5 w-3.5 text-slate-400" />
                            <span className="text-sm text-slate-700 font-medium">
                              {oc.requisicaoCompra.obraDestino?.nome || "Estoque Central"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {(() => {
                            const statusConfig = getStatusConfig(oc.status);
                            return (
                              <div className={`inline-block rounded-lg ${statusConfig.bg} ${statusConfig.border} border-2 overflow-hidden`}>
                                <Select
                                  value={oc.status}
                                  onValueChange={(v) => handleStatusChange(oc.id, v)}
                                  disabled={updating === oc.id}
                                >
                                  <SelectTrigger className="border-0 bg-transparent focus:ring-0 focus:ring-offset-0">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="APROVADA">
                                      <span className="inline-flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0"></div>
                                        <span>Aprovada</span>
                                      </span>
                                    </SelectItem>
                                    <SelectItem value="SOLICITADA">
                                      <span className="inline-flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600 flex-shrink-0"></div>
                                        <span>Solicitada</span>
                                      </span>
                                    </SelectItem>
                                    <SelectItem value="EM_TRANSITO">
                                      <span className="inline-flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-purple-600 flex-shrink-0"></div>
                                        <span>Em Trânsito</span>
                                      </span>
                                    </SelectItem>
                                    <SelectItem value="RECEBIDA_PARCIALMENTE">
                                      <span className="inline-flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-amber-600 flex-shrink-0"></div>
                                        <span>Recebida Parcialmente</span>
                                      </span>
                                    </SelectItem>
                                    <SelectItem value="RECEBIDA">
                                      <span className="inline-flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-green-600 flex-shrink-0"></div>
                                        <span>Recebida</span>
                                      </span>
                                    </SelectItem>
                                    <SelectItem value="CANCELADA">
                                      <span className="inline-flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-600 flex-shrink-0"></div>
                                        <span>Cancelada</span>
                                      </span>
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            );
                          })()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            <span className="text-xs text-slate-600 font-medium">
                              {format(new Date(oc.dataPrevistaEntrega), "dd/MM/yyyy", { locale: ptBR })}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs text-slate-600 line-clamp-2 max-w-[200px]">{oc.observacoes || <span className="text-slate-400 italic">Sem observações</span>}</div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setExpandedOCs(prev => ({ ...prev, [oc.id]: !prev[oc.id] }))}
                            className="h-8 px-3 text-xs hover:bg-blue-100"
                          >
                            {expandedOCs[oc.id] ? <ChevronUp className="h-4 w-4 mr-1" /> : <ChevronDown className="h-4 w-4 mr-1" />}
                            {expandedOCs[oc.id] ? 'Ocultar' : 'Ver Itens'}
                          </Button>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button
                            size="sm"
                            onClick={() => router.push(`/main/logistics/receipts?ocId=${oc.id}`)}
                            className="bg-green-600 hover:bg-green-700 h-8 text-xs"
                          >
                            <Package2 className="h-3.5 w-3.5 mr-1.5" />
                            Receber
                          </Button>
                        </td>
                      </tr>
                      {expandedOCs[oc.id] && (
                        <tr key={"oc-details-" + oc.id} className="bg-slate-50">
                          <td colSpan={10} className="px-6 pb-6">
                            {oc.itens && oc.itens.length > 0 ? (
                              <div className="mt-2 space-y-3">
                                <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                                  <table className="min-w-full text-xs">
                                    <thead className="bg-slate-100">
                                      <tr>
                                        <th className="py-2 px-3 text-left font-semibold text-slate-700">Item</th>
                                        <th className="py-2 px-3 text-left font-semibold text-slate-700">Código</th>
                                        <th className="py-2 px-3 text-center font-semibold text-slate-700">Qtd</th>
                                        <th className="py-2 px-3 text-center font-semibold text-slate-700">Fornecedor Item</th>
                                        <th className="py-2 px-3 text-center font-semibold text-slate-700">Preço Unitário</th>
                                        <th className="py-2 px-3 text-right font-semibold text-slate-700">Subtotal</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                      {oc.itens.map(it => {
                                        const valor = typeof it.valorUnitario === 'string' ? parseFloat(it.valorUnitario) : it.valorUnitario;
                                        const qtd = typeof it.quantidade === 'string' ? parseFloat(it.quantidade) : it.quantidade;
                                        const editValue = priceEdits[oc.id]?.[it.id] ?? (valor === 0 ? '' : valor.toString());
                                        return (
                                          <tr key={it.id} className="hover:bg-slate-50">
                                            <td className="py-2 px-3 max-w-[160px] truncate" title={it.item.nome}>{it.item.nome || `Item ${it.item.id}`}</td>
                                            <td className="py-2 px-3 text-slate-600">{it.item.codigo || '-'}</td>
                                            <td className="py-2 px-3 text-center">{qtd}</td>
                                            <td className="py-2 px-3 text-center">
                                              {(() => {
                                                const options = oc.fornecedores && oc.fornecedores.length > 0 ? oc.fornecedores : [oc.fornecedor];
                                                const current = itemFornecedorEdits[oc.id]?.[it.id] ?? (it as any).fornecedor?.id ?? null;
                                                return (
                                                  <select
                                                    value={current ?? ''}
                                                    onChange={(e) => {
                                                      const val = e.target.value ? Number(e.target.value) : null;
                                                      setItemFornecedorEdits(prev => ({
                                                        ...prev,
                                                        [oc.id]: { ...(prev[oc.id] || {}), [it.id]: val }
                                                      }));
                                                    }}
                                                    className="w-36 h-8 text-xs border border-slate-300 rounded px-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                  >
                                                    <option value="">-</option>
                                                    {options.map(f => (
                                                      <option key={f.id} value={f.id}>{f.nomeFantasia || f.razaoSocial || f.id}</option>
                                                    ))}
                                                  </select>
                                                );
                                              })()}
                                            </td>
                                            <td className="py-2 px-3 text-center">
                                              <input
                                                type="text"
                                                inputMode="decimal"
                                                value={editValue}
                                                placeholder="0,00"
                                                onChange={(e) => {
                                                  const v = e.target.value.replace(',', '.');
                                                  setPriceEdits(prev => ({
                                                    ...prev,
                                                    [oc.id]: { ...(prev[oc.id] || {}), [it.id]: v }
                                                  }));
                                                }}
                                                className="w-24 h-8 text-xs border border-slate-300 rounded px-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                              />
                                            </td>
                                            <td className="py-2 px-3 text-right font-medium text-slate-700">
                                              {valor && qtd ? (valor * qtd).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'R$ 0,00'}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-slate-600">Defina fornecedores por item e preços unitários.</span>
                                  <Button
                                    size="sm"
                                    disabled={savingPrices[oc.id]}
                                    onClick={async () => {
                                      const priceRaw = priceEdits[oc.id] || {};
                                      const fornecedorRaw = itemFornecedorEdits[oc.id] || {};
                                      const payload: Array<{ itemOrdemId: number; fornecedorId?: number; valorUnitario?: number }> = [];
                                      (oc.itens || []).forEach(it => {
                                        const priceStr = priceRaw[it.id];
                                        const fornecedorEdit = fornecedorRaw[it.id];
                                        const originalValor = typeof it.valorUnitario === 'string' ? parseFloat(it.valorUnitario) : it.valorUnitario;
                                        const originalFornecedorId = (it as any).fornecedor?.id ?? null;
                                        const priceChanged = priceStr !== undefined && priceStr !== '' && Number(priceStr) !== originalValor;
                                        const fornecedorChanged = fornecedorEdit !== undefined && fornecedorEdit !== originalFornecedorId;
                                        if (priceChanged || fornecedorChanged) {
                                          payload.push({
                                            itemOrdemId: it.id,
                                            fornecedorId: fornecedorEdit ?? originalFornecedorId ?? undefined,
                                            valorUnitario: priceChanged ? Number(priceStr) : originalValor
                                          });
                                        }
                                      });
                                      if (payload.length === 0) {
                                        toast.error('Nenhuma alteração para salvar');
                                        return;
                                      }
                                      try {
                                        setSavingPrices(prev => ({ ...prev, [oc.id]: true }));
                                        await updateItensFornecedorPreco(oc.id, payload);
                                        toast.success('Itens atualizados');
                                        await handleSearch();
                                        setExpandedOCs(prev => ({ ...prev, [oc.id]: true }));
                                      } catch (e: any) {
                                        toast.error(formatError(e, 'Erro ao atualizar itens'));
                                      } finally {
                                        setSavingPrices(prev => ({ ...prev, [oc.id]: false }));
                                      }
                                    }}
                                    className="bg-blue-600 hover:bg-blue-700"
                                  >
                                    {savingPrices[oc.id] ? 'Salvando...' : 'Salvar Itens'}
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-slate-500 mt-2">Nenhum item associado à ordem.</p>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}