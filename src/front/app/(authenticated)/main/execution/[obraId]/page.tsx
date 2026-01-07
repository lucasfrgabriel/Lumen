"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Search, BookOpen, Clock } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { PageTitle } from "@/app/components/ui/page-title";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useAuth } from "@/app/context/authContext";
import { useFindByObraId } from "@/app/lib/api/generated/tarefa-controller/tarefa-controller";
import { useFindById4 as useFindObraById } from "@/app/lib/api/generated/obra-controller/obra-controller";
import type { TarefaResponse } from "@/app/lib/api/model";


type TaskSummary = {
  id: string;
  nome: string;
  dataPrevistaFim?: string | null;
  status: string;
};

export default function ExecutionTaskListPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const obraId = params?.obraId ? Number(params.obraId) : null;

  const [searchTerm, setSearchTerm] = useState("");

  const { data: obra, isLoading: isLoadingObra } = useFindObraById(
    obraId!,
    { query: { enabled: !!obraId } }
  );

  const { data: tasksResponse = [], isLoading: isLoadingTasks, error } = useFindByObraId(
    obraId!,
    { query: { enabled: !!obraId } }
  );

  const tasks: TaskSummary[] = (tasksResponse || []).map(task => ({
      id: String(task.id),
      nome: task.nome || "Tarefa sem nome",
      dataPrevistaFim: task.dataFim,
      status: task.status || "DESCONHECIDO",
  }));


  const assignedTasks = tasks;

  const filteredTasks = assignedTasks.filter((task) =>
    task.nome.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    const dateA = a.dataPrevistaFim ? new Date(a.dataPrevistaFim) : new Date(9999, 11, 31);
    const dateB = b.dataPrevistaFim ? new Date(b.dataPrevistaFim) : new Date(9999, 11, 31);
    if (dateA.getTime() !== dateB.getTime()) return dateA.getTime() - dateB.getTime();

    const statusOrder = { EM_ANDAMENTO: 1, PENDENTE: 2, BLOQUEADA: 3, CONCLUIDA: 4 };
    return (statusOrder[a.status as keyof typeof statusOrder] || 99) - (statusOrder[b.status as keyof typeof statusOrder] || 99);
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "EM_ANDAMENTO": return "bg-blue-100 text-blue-800";
      case "PENDENTE": return "bg-yellow-100 text-yellow-800";
      case "CONCLUIDA": return "bg-green-100 text-green-800";
      case "BLOQUEADA": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "EM_ANDAMENTO": return "Em Andamento";
      case "PENDENTE": return "Pendente";
      case "CONCLUIDA": return "Concluída";
      case "BLOQUEADA": return "Bloqueada";
      default: return status;
    }
  };


  const handleTaskClick = (taskId: string) => {
    if (obraId) {
        router.push(`/main/execution/${obraId}/tasks/${taskId}`);
    } else {
        console.error("Obra ID is missing, cannot navigate to task details.");
    }
  };

  return (
    <div className="flex flex-col h-full">

      <div className="p-4 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <PageTitle
              title={isLoadingObra ? <Skeleton className="h-6 w-40" /> : <>{obra?.nome || "Tarefas da Obra"}</>}
              classNames={{ mainWrapperClass: "flex-1", innerWrapperClass: "gap-0" }}
          />
          <Button variant="ghost" size="icon" onClick={() => {/* Navigate to documentation */}}>
            <BookOpen className="w-5 h-5" />
          </Button>
        </div>
        <Input
          name="searchTask"
          placeholder="Buscar tarefa por nome..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          endContent={<Search className="w-4 h-4 text-gray-400" />}
        />
      </div>


      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {isLoadingTasks ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <p className="text-center text-red-600">Erro ao carregar tarefas.</p>
        ) : filteredTasks.length === 0 ? (
          <p className="text-center text-gray-500 mt-8">Nenhuma tarefa encontrada.</p>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => handleTaskClick(task.id)}
                className="w-full text-left bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow duration-200 block"
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-sm font-semibold text-gray-800 mr-2 line-clamp-2">{task.nome}</h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusBadge(task.status)}`}>
                    {getStatusText(task.status)}
                  </span>
                </div>
                {task.dataPrevistaFim && (
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <Clock className="w-3 h-3 mr-1" />
                    <span>Prazo: {new Date(task.dataPrevistaFim).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}