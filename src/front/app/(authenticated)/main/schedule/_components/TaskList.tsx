"use client";

import { useState } from "react";
import { 
  Clock, 
  Building2, 
  User, 
  Calendar,
  CheckCircle2,
  AlertCircle,
  XCircle,
  MoreVertical,
  Eye
} from "lucide-react";
import { Button } from "@/app/components/ui/button";

interface Tarefa {
  id: number;
  nome: string;
  dataInicio: string;
  dataFim: string;
  status: string;
  progresso: number;
  obra?: {
    id: number;
    nome: string;
  };
  usuarioResponsavel?: {
    id: number;
    nome: string;
  };
  etapaObra?: {
    id: number;
    nome: string;
  };
}

interface Obra {
  id: number;
  nome: string;
  statusObra: string;
}

interface TaskListProps {
  tarefas: Tarefa[];
  obras: Obra[];
  onRefresh: () => void;
}

export function TaskList({ tarefas, obras, onRefresh }: TaskListProps) {
  const [sortBy, setSortBy] = useState<"data" | "obra" | "status">("data");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Ordenar tarefas
  const tarefasOrdenadas = [...tarefas].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case "data":
        comparison = new Date(a.dataInicio).getTime() - new Date(b.dataInicio).getTime();
        break;
      case "obra":
        comparison = (a.obra?.nome || "").localeCompare(b.obra?.nome || "");
        break;
      case "status":
        comparison = a.status.localeCompare(b.status);
        break;
    }

    return sortOrder === "asc" ? comparison : -comparison;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDENTE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-300">
            <Clock className="w-3 h-3" />
            Pendente
          </span>
        );
      case 'EM_ANDAMENTO':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-300">
            <AlertCircle className="w-3 h-3" />
            Em Andamento
          </span>
        );
      case 'CONCLUIDA':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-300">
            <CheckCircle2 className="w-3 h-3" />
            Concluída
          </span>
        );
      case 'CANCELADA':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-300">
            <XCircle className="w-3 h-3" />
            Cancelada
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const isOverdue = (tarefa: Tarefa) => {
    if (tarefa.status === 'CONCLUIDA') return false;
    const dataFim = new Date(tarefa.dataFim);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    dataFim.setHours(0, 0, 0, 0);
    return dataFim < hoje;
  };

  const getDaysUntilDeadline = (dateString: string) => {
    const deadline = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  return (
    <div className="h-full bg-gray-50 p-6 overflow-auto">
      {/* Controles de ordenação */}
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm font-medium text-gray-700">Ordenar por:</span>
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (sortBy === "data") {
                setSortOrder(sortOrder === "asc" ? "desc" : "asc");
              } else {
                setSortBy("data");
                setSortOrder("asc");
              }
            }}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
              sortBy === "data"
                ? "bg-primary text-white border-primary"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            Data {sortBy === "data" && (sortOrder === "asc" ? "↑" : "↓")}
          </button>
          <button
            onClick={() => {
              if (sortBy === "obra") {
                setSortOrder(sortOrder === "asc" ? "desc" : "asc");
              } else {
                setSortBy("obra");
                setSortOrder("asc");
              }
            }}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
              sortBy === "obra"
                ? "bg-primary text-white border-primary"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            Obra {sortBy === "obra" && (sortOrder === "asc" ? "↑" : "↓")}
          </button>
          <button
            onClick={() => {
              if (sortBy === "status") {
                setSortOrder(sortOrder === "asc" ? "desc" : "asc");
              } else {
                setSortBy("status");
                setSortOrder("asc");
              }
            }}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
              sortBy === "status"
                ? "bg-primary text-white border-primary"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            Status {sortBy === "status" && (sortOrder === "asc" ? "↑" : "↓")}
          </button>
        </div>
      </div>

      {/* Lista de tarefas */}
      {tarefasOrdenadas.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Nenhuma atividade encontrada
            </h3>
            <p className="text-sm text-gray-600">
              Não há atividades que correspondam aos filtros selecionados.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {tarefasOrdenadas.map((tarefa) => {
            const overdue = isOverdue(tarefa);
            const daysUntil = getDaysUntilDeadline(tarefa.dataFim);
            
            return (
              <div
                key={tarefa.id}
                className={`bg-white rounded-lg border shadow-sm hover:shadow-md transition-shadow ${
                  overdue ? 'border-red-300 bg-red-50' : 'border-gray-200'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    {/* Informações principais */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <h3 className="text-base font-semibold text-gray-900 mb-2">
                            {tarefa.nome}
                          </h3>
                          
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                            {/* Obra */}
                            {tarefa.obra && (
                              <div className="flex items-center gap-1.5">
                                <Building2 className="w-4 h-4 text-gray-400" />
                                <span>{tarefa.obra.nome}</span>
                              </div>
                            )}

                            {/* Responsável */}
                            {tarefa.usuarioResponsavel && (
                              <div className="flex items-center gap-1.5">
                                <User className="w-4 h-4 text-gray-400" />
                                <span>{tarefa.usuarioResponsavel.nome}</span>
                              </div>
                            )}

                            {/* Etapa */}
                            {tarefa.etapaObra && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-gray-400">•</span>
                                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                                  {tarefa.etapaObra.nome}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Status */}
                        <div className="flex-shrink-0">
                          {getStatusBadge(tarefa.status)}
                        </div>
                      </div>

                      {/* Datas e progresso */}
                      <div className="mt-3 flex items-center gap-6">
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>{formatDate(tarefa.dataInicio)}</span>
                            <span className="text-gray-400">→</span>
                            <span className={overdue ? 'text-red-600 font-medium' : ''}>
                              {formatDate(tarefa.dataFim)}
                            </span>
                          </div>

                          {/* Alerta de prazo */}
                          {!overdue && tarefa.status !== 'CONCLUIDA' && daysUntil <= 7 && daysUntil >= 0 && (
                            <span className="text-xs text-orange-600 font-medium">
                              {daysUntil === 0 ? 'Vence hoje' : `${daysUntil} dias restantes`}
                            </span>
                          )}
                          {overdue && (
                            <span className="text-xs text-red-600 font-medium">
                              Atrasada ({Math.abs(daysUntil)} dias)
                            </span>
                          )}
                        </div>

                        {/* Barra de progresso */}
                        <div className="flex-1 max-w-xs">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  tarefa.progresso === 100
                                    ? 'bg-green-500'
                                    : tarefa.progresso >= 50
                                    ? 'bg-blue-500'
                                    : 'bg-yellow-500'
                                }`}
                                style={{ width: `${tarefa.progresso}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-medium text-gray-600 min-w-[40px] text-right">
                              {tarefa.progresso}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        Ver
                      </Button>
                      <button className="p-2 hover:bg-gray-100 rounded transition-colors">
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
