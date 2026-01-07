"use client";

import { useParams, useRouter } from "next/navigation";
import { useFindByObraId1 as useFindByObraId } from "@/app/lib/api/generated/ocorrencia-controller/ocorrencia-controller";
import { useDelete3 as useDelete, useUpdate3 as useUpdate } from "@/app/lib/api/generated/ocorrencia-controller/ocorrencia-controller";
import { Button } from "@/app/components/ui/button";
import { ArrowLeft, AlertTriangle, Loader2, Trash2, Edit3, X } from "lucide-react";
import { Label } from "@/app/components/ui/label";
import { useMemo, useState, useEffect } from "react";
import { parseLocalDate } from "@/app/lib/dateUtils";
import { Select, SelectItem } from "@/app/components/ui/select";
import { SearchableSelect } from "@/app/components/ui/searchable-select";
import { getFindByObraId1QueryKey } from "@/app/lib/api/generated/ocorrencia-controller/ocorrencia-controller";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/app/context/authContext";

export default function OcorrenciasPage() {
  const params = useParams();
  const router = useRouter();
  const obraId = useMemo(() => Number(params?.id), [params]);
  const queryClient = useQueryClient();
  const { user: usuarioLogado } = useAuth();

  const [localOcorrencias, setLocalOcorrencias] = useState<any[]>([]);
  const [editingOcorrencia, setEditingOcorrencia] = useState<number | null>(null);

  const { data: ocorrencias = [], isLoading } = useFindByObraId(obraId, {
    query: { enabled: !!obraId },
  });

  useEffect(() => {
    setLocalOcorrencias(Array.isArray(ocorrencias) ? ocorrencias : []);
  }, [ocorrencias]);

  // filters
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [filterTipo, setFilterTipo] = useState<string | undefined>(undefined);
  const [filterUrgencia, setFilterUrgencia] = useState<string | undefined>(undefined);

  const filtered = localOcorrencias.filter((o) => {
    if (filterStatus && o.status !== filterStatus) return false;
    if (filterTipo && o.tipoOcorrencia !== filterTipo) return false;
    if (filterUrgencia && o.nivelUrgencia !== filterUrgencia) return false;
    return true;
  });

  const statusLabels: Record<string, string> = {
    ABERTA: 'Aberta',
    EM_ANALISE: 'Em Análise',
    RESOLVIDA: 'Resolvida',
    FECHADA: 'Fechada',
  };

  const tipoLabels: Record<string, string> = {
    FALTA_DE_MATERIAL: 'Falta de Material',
    PROBLEMA_TECNICO: 'Problema Técnico',
    SEGURANCA: 'Segurança',
    OUTRO: 'Outro',
  };

  const { mutate: deleteOcorrenciaMutate, isPending: isDeleting } = useDelete({
    mutation: {
      onSuccess: () => {
        toast.success("Ocorrência deletada com sucesso!");
        queryClient.invalidateQueries({ queryKey: getFindByObraId1QueryKey(obraId) });
      },
      onError: (error: any) => {
        toast.error(`Erro ao deletar ocorrência: ${error?.message || 'Tente novamente.'}`);
      }
    }
  });

  const handleDeleteOcorrencia = (ocorrenciaId: number) => {
    if (!ocorrenciaId) {
      toast.error("ID da ocorrência não identificado.");
      return;
    }
    deleteOcorrenciaMutate({ id: ocorrenciaId });
  };

  const { mutate: updateOcorrenciaMutate, isPending: isUpdating } = useUpdate({
    mutation: {
      onSuccess: () => {
        toast.success("Ocorrência atualizada com sucesso!");
        setEditingOcorrencia(null);
        queryClient.invalidateQueries({ queryKey: getFindByObraId1QueryKey(obraId) });
      },
      onError: (error: any) => {
        toast.error(`Erro ao atualizar ocorrência: ${error?.message || 'Tente novamente.'}`);
      }
    }
  });

  const updateOcorrencia = (ocorrenciaId: number, updates: any) => {
    setLocalOcorrencias(current =>
      current.map(o => o.id === ocorrenciaId ? { ...o, ...updates } : o)
    );
  };

  const startEditingOcorrencia = (ocorrenciaId: number) => {
    setEditingOcorrencia(ocorrenciaId);
  };

  const cancelEditingOcorrencia = (ocorrenciaId: number) => {
    setEditingOcorrencia(null);
    queryClient.invalidateQueries({ queryKey: getFindByObraId1QueryKey(obraId) });
  };

  const saveOcorrencia = (ocorrenciaId: number) => {
    const ocorrenciaToSave = localOcorrencias.find(o => o.id === ocorrenciaId);
    if (!ocorrenciaToSave) {
      toast.error("Erro: Ocorrência não encontrada para salvar.");
      setEditingOcorrencia(null);
      return;
    }

    if (!ocorrenciaToSave.tipoOcorrencia || !ocorrenciaToSave.nivelUrgencia || !ocorrenciaToSave.descricao.trim()) {
      toast.error("Preencha todos os campos obrigatórios.");
      return;
    }

    updateOcorrenciaMutate({
      id: ocorrenciaId,
      data: {
        tipoOcorrencia: ocorrenciaToSave.tipoOcorrencia,
        descricao: ocorrenciaToSave.descricao,
        nivelUrgencia: ocorrenciaToSave.nivelUrgencia,
        status: ocorrenciaToSave.status,
        tarefaId: ocorrenciaToSave.tarefaId,
        obraId: obraId,
        reportadoPorId: usuarioLogado?.id || 0,
      }
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gradient-to-br from-gray-50 to-gray-100/50">
      <div className="px-6 md:px-8 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()} className="gap-2 hover:bg-gray-100 transition-colors shrink-0 w-auto">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar</span>
          </Button>
          <div className="flex-1 min-w-0 overflow-hidden">
            <h1 className="text-xl font-bold text-gray-900 truncate">Ocorrências da Obra</h1>
            <p className="text-sm text-gray-500 truncate">Visualize as ocorrências registradas nesta obra</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6">
        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-64 gap-3">
            <Loader2 className="animate-spin text-primary w-10 h-10" />
            <p className="text-sm text-gray-500 font-medium">Carregando ocorrências...</p>
          </div>
        ) : ocorrencias.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <AlertTriangle className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Nenhuma ocorrência encontrada</h3>
            <p className="text-sm text-gray-500">Ainda não há ocorrências cadastradas para esta obra.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">{filtered.length} {filtered.length === 1 ? 'ocorrência' : 'ocorrências'}</p>
            </div>

            <div className="flex gap-3 items-center">
              <div className="w-48">
                <SearchableSelect
                  options={[{ value: '', label: 'Todas' }, { value: 'ABERTA', label: 'Aberta' }, { value: 'EM_ANALISE', label: 'Em Análise' }, { value: 'RESOLVIDA', label: 'Resolvida' }, { value: 'FECHADA', label: 'Fechada' }]}
                  value={filterStatus}
                  onValueChange={(v) => setFilterStatus(v || undefined)}
                  placeholder="Filtrar por status"
                />
              </div>
              <div className="w-48">
                <SearchableSelect
                  options={[{ value: '', label: 'Todos' }, ...Object.keys(tipoLabels).map((k) => ({ value: k, label: tipoLabels[k] }))]}
                  value={filterTipo}
                  onValueChange={(v) => setFilterTipo(v || undefined)}
                  placeholder="Filtrar por tipo"
                />
              </div>
              <div className="w-48">
                <SearchableSelect
                  options={[{ value: '', label: 'Todas' }, { value: 'BAIXA', label: 'Baixa' }, { value: 'MEDIA', label: 'Média' }, { value: 'ALTA', label: 'Alta' }]}
                  value={filterUrgencia}
                  onValueChange={(v) => setFilterUrgencia(v || undefined)}
                  placeholder="Filtrar por urgência"
                />
              </div>
            </div>

            {filtered.map((o: any, index: number) => {
              const ocorrenciaId = o.id;
              const editingKeyForItem = `${ocorrenciaId ?? index}`

              return (
                <div key={editingKeyForItem} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all group">
                  {editingOcorrencia === ocorrenciaId ? (
                    <div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-1">
                          <Label htmlFor={`editOcorrTipo-${ocorrenciaId}`} className="text-xs font-medium text-gray-700">Tipo *</Label>
                          <select
                            id={`editOcorrTipo-${ocorrenciaId}`}
                            value={o.tipoOcorrencia}
                            onChange={(e) => updateOcorrencia(ocorrenciaId, { tipoOcorrencia: e.target.value })}
                            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            <option value="">Selecione</option>
                            <option value="FALTA_DE_MATERIAL">Falta de Material</option>
                            <option value="PROBLEMA_TECNICO">Problema Técnico</option>
                            <option value="SEGURANCA">Segurança</option>
                            <option value="OUTRO">Outro</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`editOcorrUrgencia-${ocorrenciaId}`} className="text-xs font-medium text-gray-700">Urgência *</Label>
                          <select
                            id={`editOcorrUrgencia-${ocorrenciaId}`}
                            value={o.nivelUrgencia}
                            onChange={(e) => updateOcorrencia(ocorrenciaId, { nivelUrgencia: e.target.value })}
                            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            <option value="">Selecione</option>
                            <option value="BAIXA">Baixa</option>
                            <option value="MEDIA">Média</option>
                            <option value="ALTA">Alta</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`editOcorrStatus-${ocorrenciaId}`} className="text-xs font-medium text-gray-700">Status *</Label>
                          <select
                            id={`editOcorrStatus-${ocorrenciaId}`}
                            value={o.status}
                            onChange={(e) => updateOcorrencia(ocorrenciaId, { status: e.target.value })}
                            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            <option value="ABERTA">Aberta</option>
                            <option value="EM_ANALISE">Em Análise</option>
                            <option value="RESOLVIDA">Resolvida</option>
                            <option value="FECHADA">Fechada</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`editOcorrDesc-${ocorrenciaId}`} className="text-xs font-medium text-gray-700">Descrição *</Label>
                          <textarea
                            id={`editOcorrDesc-${ocorrenciaId}`}
                            value={o.descricao}
                            onChange={(e) => updateOcorrencia(ocorrenciaId, { descricao: e.target.value })}
                            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                            rows={3}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-end mt-4 gap-2 pt-3 border-t border-gray-100">
                        <Button variant="ghost" size="sm" onClick={() => cancelEditingOcorrencia(ocorrenciaId)}>Cancelar</Button>
                        <Button size="sm" onClick={() => saveOcorrencia(ocorrenciaId)} disabled={isUpdating}>
                          {isUpdating ? <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Salvando...</> : 'Salvar'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-900 truncate" title={o.descricao}>{tipoLabels[o.tipoOcorrencia] || o.tipoOcorrencia}</h4>
                          <p className="text-sm text-gray-600 mt-1 truncate">{o.descricao || 'Sem descrição'}</p>
                          <div className="flex items-center gap-2 mt-3 flex-wrap">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${o.nivelUrgencia === 'ALTA' ? 'bg-red-100 text-red-700' : o.nivelUrgencia === 'MEDIA' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                              {o.nivelUrgencia || 'Não Informada'}
                            </span>
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700">
                              {statusLabels[o.status] || o.status}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 p-0 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            onClick={() => startEditingOcorrencia(ocorrenciaId)}
                            title="Editar ocorrência"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            onClick={() => handleDeleteOcorrencia(ocorrenciaId)}
                            disabled={isDeleting}
                            title="Excluir ocorrência"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
