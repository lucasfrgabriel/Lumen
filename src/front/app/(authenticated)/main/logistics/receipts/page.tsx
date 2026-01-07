"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Textarea } from "@/app/components/ui/textarea";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/app/components/ui/select";
import { Skeleton } from "@/app/components/ui/skeleton";
import { toast } from "sonner";
import { PackageCheck, Search, Upload, CheckCircle2, AlertCircle, XCircle, FileText, Calendar, Building2, ChevronDown, ChevronUp } from "lucide-react";
import { getOrdemCompraById, registrarEntrada, type RegistrarEntradaDTO } from "@/app/lib/api/logistica";
import { formatError } from "@/app/lib/axios";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// Helper para retornar cores e label de cada status
function getStatusConfig(status: string) {
  const configs: Record<string, { bg: string; text: string; border: string; label: string }> = {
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

export default function ReceiptsPage() {
  const searchParams = useSearchParams();
  const ocIdParam = searchParams?.get("ocId");

  const [ocId, setOcId] = useState(ocIdParam || "");
  const [oc, setOc] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dataRecebimento, setDataRecebimento] = useState(new Date().toISOString().slice(0, 16));
  const [observacoes, setObservacoes] = useState("");
  const [notaFiscal, setNotaFiscal] = useState<File | null>(null);
  const [itensRecebidos, setItensRecebidos] = useState<Array<{
    itemId: number;
    quantidadeRecebida: number;
    qualidade: "CONFORME" | "NAO_CONFORME";
  }>>([]);

  const loadOC = async (id: string) => {
    try {
      setLoading(true);
      const data = await getOrdemCompraById(Number(id));
      setOc(data);
      // Inicializar itens recebidos com as quantidades pedidas
      if (data.itens && data.itens.length > 0) {
        const itensIniciais = data.itens.map((itemOC: any) => ({
          itemId: itemOC.item.id,
          quantidadeRecebida: Number(itemOC.quantidade),
          qualidade: "CONFORME" as const,
        }));
        setItensRecebidos(itensIniciais);
      } else {
        setItensRecebidos([]);
      }
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao carregar ordem de compra"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ocIdParam) loadOC(ocIdParam);
  }, [ocIdParam]);

  const handleConfirmarEntrada = async (parcial: boolean) => {
    if (!oc) return;

    // Validar se há itens recebidos
    if (itensRecebidos.length === 0) {
      toast.error("Nenhum item informado para recebimento");
      return;
    }

    // Validar se há quantidade recebida maior que 0
    const itensComQuantidade = itensRecebidos.filter(i => i.quantidadeRecebida > 0);
    if (itensComQuantidade.length === 0) {
      toast.error("Informe ao menos uma quantidade recebida maior que zero");
      return;
    }

    try {
      setSubmitting(true);
      const payload: RegistrarEntradaDTO = {
        ordemCompraId: oc.id,
        dataRecebimento,
        itensRecebidos: itensComQuantidade,
        observacoes,
        notaFiscalURL: undefined,
      };
      await registrarEntrada(payload);
      toast.success(parcial ? "Entrada parcial registrada com sucesso!" : "Entrada total confirmada com sucesso!");
      // Recarregar a ordem para ver o status atualizado
      await loadOC(String(oc.id));
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao registrar entrada"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
            <PackageCheck className="h-8 w-8 text-blue-600" />
            Registrar Entrada de Material
          </h1>
          <p className="text-sm text-slate-600 mt-1">Confirme o recebimento de materiais das ordens de compra</p>
        </div>

        {/* Buscar Ordem de Compra */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">
                Buscar Ordem de Compra
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  name="oc"
                  placeholder="Digite o número da ordem de compra"
                  value={ocId}
                  onChange={(e) => setOcId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && ocId && loadOC(ocId)}
                  className="w-full h-11 pl-10 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <Button
              onClick={() => ocId && loadOC(ocId)}
              disabled={loading || !ocId}
              className="h-11 px-6 bg-blue-600 hover:bg-blue-700 whitespace-nowrap flex-shrink-0 w-fit"
            >
              <Search className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{loading ? "Carregando..." : "Buscar"}</span>
            </Button>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
            <Skeleton className="h-40 w-full" />
          </div>
        )}

        {oc && (
          <>
            {/* Informações da OC */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Informações da Ordem</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-xs font-medium text-blue-700 uppercase tracking-wide mb-1">Ordem de Compra</p>
                  <p className="text-2xl font-bold text-blue-900">#{oc.id}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <p className="text-xs font-medium text-slate-700 uppercase tracking-wide mb-1">
                    {oc.fornecedores && oc.fornecedores.length > 0 ? "Fornecedores" : "Fornecedor"}
                  </p>
                  {oc.fornecedores && oc.fornecedores.length > 0 ? (
                    <div className="space-y-1">
                      {oc.fornecedores.map((f: any) => (
                        <p key={f.id} className="text-sm font-semibold text-slate-900">
                          {f.nomeFantasia || f.razaoSocial || f.id}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-lg font-semibold text-slate-900">
                      {oc.fornecedor?.nomeFantasia || oc.fornecedor?.razaoSocial || oc.fornecedor?.nome || "Não especificado"}
                    </p>
                  )}
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <p className="text-xs font-medium text-green-700 uppercase tracking-wide mb-1">Destino</p>
                  <p className="text-lg font-semibold text-green-900">{oc.requisicaoCompra?.obraDestino?.nome || "Estoque Central"}</p>
                </div>
                {(() => {
                  const statusConfig = getStatusConfig(oc.status);
                  return (
                    <div className={`rounded-lg p-4 border-2 ${statusConfig.bg} ${statusConfig.border}`}>
                      <p className={`text-xs font-medium uppercase tracking-wide mb-1 ${statusConfig.text}`}>Status Atual</p>
                      <div className={`inline-flex items-center px-3 py-1 rounded-lg ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} border-2 font-bold text-sm shadow-sm`}>
                        {statusConfig.label}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Informações adicionais */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  <span className="text-slate-600">Data de emissão:</span>
                  <span className="font-semibold text-slate-900">
                    {oc.dataEmissao ? format(new Date(oc.dataEmissao), "dd/MM/yyyy", { locale: ptBR }) : '-'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  <span className="text-slate-600">Previsão de entrega:</span>
                  <span className="font-semibold text-slate-900">
                    {format(new Date(oc.dataPrevistaEntrega), "dd/MM/yyyy", { locale: ptBR })}
                  </span>
                </div>
              </div>

              {/* Valor total da ordem */}
              {oc.itens && oc.itens.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Valor Total da Ordem:</span>
                    <span className="text-2xl font-bold text-blue-900">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
                        oc.itens.reduce((sum: number, item: any) =>
                          sum + (Number(item.quantidade) * Number(item.valorUnitario)), 0
                        )
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Data e Nota Fiscal */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Dados do Recebimento</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-sm font-medium mb-1.5 flex items-center gap-2 text-slate-700">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    Data e Hora do Recebimento <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="dataRecebimento"
                    type="datetime-local"
                    value={dataRecebimento}
                    onChange={(e) => setDataRecebimento(e.target.value)}
                    className="w-full h-11 px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 flex items-center gap-2 text-slate-700">
                    <Upload className="h-4 w-4 text-blue-600" />
                    Nota Fiscal
                  </label>
                  <div className="relative">
                    <input
                      name="notaFiscal"
                      type="file"
                      accept=".pdf,.xml,.jpg,.jpeg,.png"
                      onChange={(e) => setNotaFiscal(e.target.files?.[0] || null)}
                      className="w-full h-11 px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                  {notaFiscal && (
                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Arquivo selecionado: {notaFiscal.name}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Itens da OC */}
            <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200 bg-slate-50">
                <h2 className="text-lg font-semibold text-slate-900">Itens da Ordem de Compra</h2>
                <p className="text-sm text-slate-600 mt-1">Confirme as quantidades e qualidade dos itens recebidos</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-slate-300">
                    <tr>
                      <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wider">Item</th>
                      <th className="py-3 px-4 text-left text-xs font-bold text-slate-800 uppercase tracking-wider">Fornecedor</th>
                      <th className="py-3 px-4 text-center text-xs font-bold text-slate-800 uppercase tracking-wider">Valor Unit.</th>
                      <th className="py-3 px-4 text-center text-xs font-bold text-slate-800 uppercase tracking-wider">Qtd Pedida</th>
                      <th className="py-3 px-4 text-center text-xs font-bold text-slate-800 uppercase tracking-wider">Qtd Recebida</th>
                      <th className="py-3 px-4 text-center text-xs font-bold text-slate-800 uppercase tracking-wider">Qualidade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {oc.itens && oc.itens.length > 0 ? (
                      oc.itens.map((itemOC: any, idx: number) => {
                        const handleQtdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                          const qtd = Number(e.target.value);
                          setItensRecebidos(prev => {
                            const existing = prev.find(i => i.itemId === itemOC.item.id);
                            if (existing) {
                              return prev.map(i => i.itemId === itemOC.item.id ? { ...i, quantidadeRecebida: qtd } : i);
                            }
                            return [...prev, { itemId: itemOC.item.id, quantidadeRecebida: qtd, qualidade: "CONFORME" }];
                          });
                        };

                        const handleQualidadeChange = (value: string) => {
                          setItensRecebidos(prev => {
                            const existing = prev.find(i => i.itemId === itemOC.item.id);
                            if (existing) {
                              return prev.map(i => i.itemId === itemOC.item.id ? { ...i, qualidade: value as "CONFORME" | "NAO_CONFORME" } : i);
                            }
                            return [...prev, { itemId: itemOC.item.id, quantidadeRecebida: Number(itemOC.quantidade), qualidade: value as "CONFORME" | "NAO_CONFORME" }];
                          });
                        };

                        return (
                          <tr key={itemOC.id} className="hover:bg-blue-50/30 transition-colors">
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-semibold text-slate-900 text-sm">{itemOC.item?.nome || `Item #${itemOC.item?.id}`}</p>
                                <p className="text-xs text-slate-500">{itemOC.item?.categoria || ''}</p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-xs text-slate-700 font-medium">
                                {itemOC.fornecedor?.nomeFantasia || itemOC.fornecedor?.razaoSocial || oc.fornecedor?.nomeFantasia || oc.fornecedor?.razaoSocial || '-'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className="text-sm font-medium text-slate-700">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(itemOC.valorUnitario))}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-xs shadow-sm">
                                {Number(itemOC.quantidade).toFixed(2)} {itemOC.item?.unidadeMedida || 'un'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <input
                                name={`qtd-${idx}`}
                                type="number"
                                min="0"
                                step="0.01"
                                max={Number(itemOC.quantidade)}
                                defaultValue={Number(itemOC.quantidade)}
                                onChange={handleQtdChange}
                                className="w-32 mx-auto h-10 px-3 py-2 border border-slate-300 rounded-md text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                                placeholder="Qtd"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <Select
                                defaultValue="CONFORME"
                                name={`qualidade-${idx}`}
                                onValueChange={handleQualidadeChange}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="CONFORME">
                                    <span className="flex items-center gap-2">
                                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                                      Conforme
                                    </span>
                                  </SelectItem>
                                  <SelectItem value="NAO_CONFORME">
                                    <span className="flex items-center gap-2">
                                      <XCircle className="h-4 w-4 text-red-600" />
                                      Não Conforme
                                    </span>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-8 px-4 text-center text-slate-500">
                          Nenhum item encontrado nesta ordem de compra.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Observações */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
              <label className="text-sm font-medium mb-1.5 flex items-center gap-2 text-slate-700">
                <FileText className="h-4 w-4 text-blue-600" />
                Observações sobre o Recebimento
              </label>
              <Textarea
                name="observacoes"
                placeholder="Descreva quaisquer observações relevantes sobre o recebimento dos materiais..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="min-h-[100px] resize-none"
              />
            </div>

            {/* Informação sobre sincronização de status */}
            <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-blue-900 mb-1">Sincronização Automática de Status</h3>
                  <p className="text-xs text-blue-700">
                    Ao confirmar o recebimento, o status da ordem de compra será atualizado automaticamente:
                  </p>
                  <ul className="text-xs text-blue-700 mt-2 space-y-1 ml-4 list-disc">
                    <li><span className="font-semibold">Entrada Parcial:</span> Status mudará para <span className="inline-flex items-center px-2 py-0.5 rounded bg-amber-100 text-amber-700 font-semibold">Recebida Parcialmente</span></li>
                    <li><span className="font-semibold">Entrada Total:</span> Status mudará para <span className="inline-flex items-center px-2 py-0.5 rounded bg-green-100 text-green-700 font-semibold">Recebida</span></li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Ações */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
              <div className="flex flex-wrap gap-3 justify-end">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => toast.info("Rejeição em desenvolvimento")}
                  disabled={submitting}
                  className="bg-red-600 hover:bg-red-700"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Rejeitar Entrega
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleConfirmarEntrada(true)}
                  disabled={submitting}
                  className="border-amber-300 hover:bg-amber-50"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Entrada Parcial
                </Button>
                <Button
                  type="button"
                  onClick={() => handleConfirmarEntrada(false)}
                  disabled={submitting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  {submitting ? "Processando..." : "Confirmar Entrada Total"}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}