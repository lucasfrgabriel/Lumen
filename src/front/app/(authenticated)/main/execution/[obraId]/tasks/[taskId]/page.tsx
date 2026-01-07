// app/(authenticated)/main/execution/[obraId]/tasks/[taskId]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Clock, Info, Paperclip, MessageSquare, AlertTriangle, Save } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Select, SelectItem } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { InputFile } from "@/app/components/ui/input-file";
import { Skeleton } from "@/app/components/ui/skeleton";
import { toast } from "sonner";
import { formatError } from "@/app/lib/axios";
import { cn } from "@/app/lib/utils";
import { useUpdate1 as useUpdate, useUpdateProgresso } from "@/app/lib/api/generated/tarefa-controller/tarefa-controller";
import type { UpdateTarefaRequest, UpdateProgressoRequest } from "@/app/lib/api/model";


// --- MOCK TEMPORÁRIO para os dados da tarefa (Manter enquanto o hook real não existe) ---
type TaskDetail = {
  id: string;
  nome: string;
  descricao?: string;
  dataInicio: string;
  dataFim: string;
  status: string;
  observacoes?: string;
  progresso?: number;
};
const getMockTaskById = (taskId: string | null): TaskDetail | null => {
  if (!taskId) return null;
  // Simular busca em uma lista ou retornar dados fixos
  if (taskId === "101") {
    return {
      id: taskId,
      nome: `Instalar Painéis Solares - Bloco A`,
      descricao: "Instalação dos painéis solares no telhado do Bloco A conforme projeto.",
      dataInicio: "2025-11-10",
      dataFim: "2025-11-12",
      status: "EM_ANDAMENTO",
      observacoes: "Iniciada conforme planejado.",
      progresso: 50,
    };
  }
  if (taskId === "102") {
    return {
      id: taskId,
      nome: `Conectar Inversor Principal`,
      descricao: "Conectar o inversor principal ao quadro geral e aos painéis.",
      dataInicio: "2025-11-12",
      dataFim: "2025-11-13",
      status: "PENDENTE",
      observacoes: "",
      progresso: 0,
    };
  }
  // Retornar um mock genérico para outros IDs ou null
  return {
    id: taskId,
    nome: `Detalhe Tarefa Mock ${taskId}`,
    descricao: "Descrição mock da tarefa.",
    dataInicio: "2025-11-10",
    dataFim: "2025-11-15",
    status: "PENDENTE",
    observacoes: "",
    progresso: 0,
  };
};
// --- FIM DO MOCK ---


export default function ExecutionTaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const obraId = params?.obraId as string;
  const taskId = params?.taskId as string;

  const [currentStatus, setCurrentStatus] = useState<string>("");
  const [observations, setObservations] = useState<string>("");
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);

  // --- Uso do Mock (enquanto o hook real não existe) ---
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = () => {
    setIsLoading(true);
    setError(null);
    // Simular refetch buscando o mock novamente
    setTimeout(() => {
      const fetchedTask = getMockTaskById(taskId);
      setTask(fetchedTask);
      setIsLoading(false);
      if (!fetchedTask) {
        setError(new Error("Tarefa não encontrada (mock)"));
      }
    }, 300); // Simular delay da rede
  };

  useEffect(() => {
    refetch(); // Busca inicial
  }, [taskId]);
  // --- Fim do Uso do Mock ---

  /*
  // TODO: Substituir o bloco acima pelo hook real quando o endpoint GET /api/tarefas/{id} estiver pronto
  const { data: taskData, isLoading, error, refetch } = useFindTaskById(
      taskId ? parseInt(taskId, 10) : 0, // Passa 0 ou um ID inválido se taskId não existir para desabilitar
      {
          query: {
              enabled: !!taskId && !isNaN(parseInt(taskId, 10)), // Habilita a query apenas se taskId for um número válido
              select: (fetchedTask) => ({ // Mapeia a resposta da API (Tarefa) para TaskDetail se necessário
                  id: String(fetchedTask.id),
                  nome: fetchedTask.nome || "Tarefa sem nome",
                  descricao: fetchedTask.descricao, // Assumindo que Tarefa tem descricao
                  dataInicio: fetchedTask.dataInicio || "",
                  dataFim: fetchedTask.dataFim || "",
                  status: fetchedTask.status || "DESCONHECIDO",
                  observacoes: fetchedTask.observacoes, // Assumindo que Tarefa tem observacoes
                  progresso: fetchedTask.progresso,
              })
          }
      }
  );
  // Renomear taskData para task para o resto do componente funcionar
  const task = taskData;
  */

  const { mutate: updateTaskMutate, isPending: isUpdatingTask } = useUpdate();
  const { mutate: updateProgressoMutate, isPending: isUpdatingProgresso } = useUpdateProgresso();

  const isUpdating = isUpdatingTask || isUpdatingProgresso;

  useEffect(() => {
    if (task) {
      setCurrentStatus(task.status);
      setObservations(task.observacoes || "");
    }
  }, [task]);

  const handleFileChange = (selectedFiles: File[]) => {
    setFilesToUpload(selectedFiles);
    console.log("Files selected:", selectedFiles);
    toast.info(`${selectedFiles.length} arquivo(s) selecionado(s). Salve para enviar.`);
  };

  const handleSave = async () => {
    if (!task || !taskId) return;

    const taskIdNumber = parseInt(taskId, 10);
    if (isNaN(taskIdNumber)) {
      toast.error("ID da tarefa inválido.");
      return;
    }

    let somethingChanged = false;
    const promises = [];

    // --- Lógica de Upload de Arquivo (Placeholder) ---
    if (filesToUpload.length > 0) {
      console.log("Uploading files:", filesToUpload);
      setFilesToUpload([]);
      somethingChanged = true;
      toast.info("Evidências serão enviadas (simulado).");
    }
    // --- Fim Placeholder ---

    const statusChanged = currentStatus !== task.status;
    if (statusChanged) {
      somethingChanged = true;
      let progressoValue = task.progresso ?? 0;
      if (currentStatus === "PENDENTE") progressoValue = 0;
      else if (currentStatus === "EM_ANDAMENTO") progressoValue = task.progresso === 100 || task.progresso === 0 ? 50 : task.progresso ?? 50; // Evita zerar se já tiver progresso
      else if (currentStatus === "CONCLUIDA") progressoValue = 100;
      else if (currentStatus === "BLOQUEADA") progressoValue = task.progresso ?? 0;

      const progressoPayload: UpdateProgressoRequest = { progresso: progressoValue };

      promises.push(
        new Promise<void>((resolve, reject) => {
          updateProgressoMutate({ id: taskIdNumber, data: progressoPayload }, {
            onSuccess: () => resolve(),
            onError: (err) => reject(err)
          });
        })
      );
    }

    const observationChanged = observations !== (task.observacoes || "");
    const payload: Partial<UpdateTarefaRequest> = {};

    if (Object.keys(payload).length > 0) {
      somethingChanged = true;
      promises.push(
        new Promise<void>((resolve, reject) => {
          updateTaskMutate({ id: taskIdNumber, data: payload as UpdateTarefaRequest }, {
            onSuccess: () => resolve(),
            onError: (err) => reject(err)
          });
        })
      );
    }

    if (!somethingChanged) {
      toast.info("Nenhuma alteração detectada para salvar.");
      return;
    }

    try {
      await Promise.all(promises);
      toast.success("Atualizações salvas com sucesso!");
      refetch();
    } catch (err) {
      toast.error(formatError(err as any, "Falha ao salvar atualizações."));
      refetch();
    }
  };

  const handleReportOccurrence = () => {
    router.push(`/main/execution/${obraId}/tasks/${taskId}/report`);
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="p-4 text-center">
        <p className="text-red-600">Erro ao carregar a tarefa ou tarefa não encontrada.</p>
        <Button variant="outline" onClick={() => router.back()} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-white border-b border-gray-200 flex items-center">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="mr-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-lg font-semibold truncate flex-1">{task.nome}</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-6 pb-20"> {/* Add padding-bottom */}
        {/* Task Details */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-3">
          <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center"><Info className="w-4 h-4 mr-2" />Detalhes</h3>
          {task.descricao && <p className="text-sm text-gray-700">{task.descricao}</p>}
          <div className="flex items-center text-sm">
            <Clock className="w-4 h-4 mr-2 text-gray-500" />
            <span className="text-gray-500 mr-1">Prazo:</span>
            <span className="font-medium">{new Date(task.dataInicio).toLocaleDateString('pt-BR', { timeZone: 'UTC' })} - {new Date(task.dataFim).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</span>
          </div>
        </div>

        {/* Status Update */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <label htmlFor="statusSelect" className="text-sm font-medium text-gray-700 block mb-2">Alterar Status</label>
          <Select
            name="statusSelect"
            value={currentStatus}
            onValueChange={(value) => setCurrentStatus(value)}
          >
            <SelectItem value="PENDENTE">Pendente</SelectItem>
            <SelectItem value="EM_ANDAMENTO">Em Andamento</SelectItem>
            <SelectItem value="CONCLUIDA">Concluída</SelectItem>
            <SelectItem value="BLOQUEADA">Bloqueada</SelectItem>
          </Select>
        </div>

        {/* Observations */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <label htmlFor="observations" className="text-sm font-medium text-gray-700 mb-2 flex items-center"><MessageSquare className="w-4 h-4 mr-2" />Observações</label>
          <Textarea
            id="observations"
            name="observations"
            placeholder="Adicione notas sobre o andamento..."
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            className="min-h-[80px]"
          />
        </div>

        {/* Evidence Upload */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <label className="text-sm font-medium text-gray-700 mb-2 flex items-center"><Paperclip className="w-4 h-4 mr-2" />Adicionar Registros (Fotos/Vídeos)</label>
          <InputFile
            name="evidence"
            onFileChange={handleFileChange}
            accept="image/*,video/*"
            multiple
          />
          {filesToUpload.length > 0 && (
            <div className="mt-2 text-xs text-gray-500">
              {filesToUpload.length} arquivo(s) pronto(s) para enviar ao salvar.
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions - Fixed at bottom */}
      <div className="sticky bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          onClick={handleReportOccurrence}
          className="gap-2"
          disabled={isUpdating}
        >
          <AlertTriangle className="w-4 h-4" /> Reportar Ocorrência
        </Button>
        <Button
          onClick={handleSave}
          className="gap-2"
          isLoading={isUpdating}
          disabled={isUpdating}
        >
          <Save className="w-4 h-4" /> Salvar Atualização
        </Button>
      </div>
    </div>
  );
}