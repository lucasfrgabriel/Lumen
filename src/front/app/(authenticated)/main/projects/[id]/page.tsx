"use client";

import { useParams, useRouter } from "next/navigation";
import { useFindById4 as useFindById } from "@/app/lib/api/generated/obra-controller/obra-controller";
import { useUpdate1 as useUpdate, useUpdateProgresso } from '@/app/lib/api/generated/tarefa-controller/tarefa-controller';
import { useCreate4 } from '@/app/lib/api/generated/ocorrencia-controller/ocorrencia-controller';
import { useFindAll1 as useFindAllUsers } from '@/app/lib/api/generated/usuario-controller/usuario-controller';
import { UpdateTarefaRequest, UpdateProgressoRequest } from "@/app/lib/api/model";
import { Button } from "@/app/components/ui/button";
import { ArrowLeft, Calendar, User, Building2, ListPlus, Plus, Trash2, Edit3, X, Loader2, BarChart3, AlertTriangle } from "lucide-react";
import Image from "next/image";
import { useMemo, useState, useEffect } from "react";
import { Label } from "@/app/components/ui/label";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/app/context/authContext";
import { AxiosError } from "axios";
import { formatError } from '../../../../lib/axios';
import { parseLocalDate } from "@/app/lib/dateUtils";

interface Task {
  id: string;
  nomeTarefa: string;
  selecionarEtapa: string;
  dataInicio: string;
  dataFim: string;
  selecionarResponsavel: string;
  adicionarDependencia: string[];
  progresso: number; // 0-100
  status: string;
  isEditing?: boolean;
}

export default function ObraDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const obraId = useMemo(() => Number(params?.id), [params]);
  const { user: usuarioLogado } = useAuth();

  const { data: obra, isLoading } = useFindById(obraId, {
    query: { enabled: !!obraId },
  });

  // Buscar usuários do banco de dados
  const { data: usersData, isLoading: isLoadingUsers } = useFindAllUsers();
  const users = usersData || [];

  const etapas = [
    "Homologação",
    "Compras",
    "Execução",
    "Finalização",
    "Entrega"
  ];

  const statusTarefas = [
    { value: "PENDENTE", label: "Pendente" },
    { value: "EM_ANDAMENTO", label: "Em Andamento" },
    { value: "CONCLUIDA", label: "Concluída" },
    { value: "BLOQUEADA", label: "Bloqueada" },
  ];

  const statusOcorrencia = [
    { value: "ABERTA", label: "Aberta" },
    { value: "EM_ANALISE", label: "Em Análise" },
    { value: "RESOLVIDA", label: "Resolvida" },
    { value: "FECHADA", label: "Fechada" },
  ];

  const tipoOcorrencia = [
    { value: "FALTA_DE_MATERIAL", label: "Falta de Material" },
    { value: "PROBLEMA_TECNICO", label: "Problema Técnico" },
    { value: "SEGURANCA", label: "Segurança" },
    { value: "OUTRO", label: "Outro" },
  ];

  const nivelUrgencia = [
    { value: "BAIXA", label: "Baixa" },
    { value: "MEDIA", label: "Média" },
    { value: "ALTA", label: "Alta" },
  ];

  const [ocorrenciaFormTaskId, setOcorrenciaFormTaskId] = useState<string | null>(null);

  const [novaOcorrencia, setNovaOcorrencia] = useState({
    tipoOcorrencia: '',
    descricao: '',
    nivelUrgencia: '',
    status: 'ABERTA',
  });

  const { mutate: reportarOcorrenciaMutate, isPending: ocorrenciaLoading } = useCreate4({
    mutation: {
      onSuccess: () => {
        toast.success("Ocorrência reportada com sucesso!");
        setOcorrenciaFormTaskId(null);
        setNovaOcorrencia({
          tipoOcorrencia: '',
          descricao: '',
          nivelUrgencia: '',
          status: 'ABERTA',
        });
      },
      onError: (error: any) => {
        toast.error(`Erro ao reportar ocorrência: ${error?.message || 'Tente novamente.'}`);
      }
    }
  });

  const handleReportarOcorrencia = (tarefaId: string) => {
    if (!usuarioLogado || !obraId || !tarefaId) {
      toast.error("Faltam informações para reportar a ocorrência (usuário, obra ou tarefa).");
      return;
    }
    if (!novaOcorrencia.tipoOcorrencia || !novaOcorrencia.nivelUrgencia || !novaOcorrencia.descricao.trim()) {
      toast.warning("Preencha todos os campos obrigatórios da ocorrência (Tipo, Urgência, Descrição).");
      return;
    }

    reportarOcorrenciaMutate({
      data: {
        tipoOcorrencia: novaOcorrencia.tipoOcorrencia as any,
        descricao: novaOcorrencia.descricao,
        nivelUrgencia: novaOcorrencia.nivelUrgencia as any,
        status: novaOcorrencia.status,
        tarefaId: parseInt(tarefaId, 10),
        obraId: obraId,
        reportadoPorId: usuarioLogado.id,
      }
    });
  };

  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [newTask, setNewTask] = useState<Partial<Task>>({});
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [etapasDisponiveis, setEtapasDisponiveis] = useState<any[]>([]);
  
  // Mapeamento local de tarefaId -> nome da etapa
  const [tarefaEtapaMap, setTarefaEtapaMap] = useState<Record<string, string>>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`tarefa-etapa-map-${obraId}`);
      return stored ? JSON.parse(stored) : {};
    }
    return {};
  });

  // Função para salvar o mapeamento no localStorage
  const saveTarefaEtapaMapping = (tarefaId: string, etapaNome: string) => {
    // Salvar diretamente no localStorage primeiro (síncrono)
    if (typeof window !== 'undefined') {
      const currentMap = tarefaEtapaMap;
      const updated = { ...currentMap, [tarefaId]: etapaNome };
      localStorage.setItem(`tarefa-etapa-map-${obraId}`, JSON.stringify(updated));
      // Depois atualizar o estado
      setTarefaEtapaMap(updated);
    }
  };

  const { mutate: updateTaskMutate, isPending: isUpdatingTask } = useUpdate({
    mutation: {
      onSuccess: (updatedTaskData, variables) => {
        // Não recarregar aqui, esperar o progresso ser atualizado
      },
      onError: (error: any, variables) => {
        const taskToSave = tasks.find(t => t.id === String(variables.id));
        const taskName = taskToSave?.nomeTarefa || `ID ${variables.id}`;
        toast.error(`Erro ao salvar tarefa "${taskName}": ${error?.message || 'Tente novamente.'}`);
      },
    },
  });

  const { mutate: updateProgressoMutate, isPending: isUpdatingProgress } = useUpdateProgresso({
    mutation: {
      onSuccess: (updatedTaskData, variables) => {
        toast.success(`Tarefa atualizada com sucesso!`);
        setEditingTask(null);
        loadTasks();
      },
      onError: (error: any, variables) => {
        const taskToSave = tasks.find(t => t.id === String(variables.id));
        const taskName = taskToSave?.nomeTarefa || `ID ${variables.id}`;
        toast.error(`Erro ao salvar progresso da tarefa "${taskName}": ${formatError(error as AxiosError, 'Tente novamente.')}`);
      },
    },
  });

  // funcao para calcular a data de início da obra
  const getObraDataInicio = () => {
    if (obra?.dataInicio) {
      const dataInicio = parseLocalDate(obra.dataInicio as string);
      if (dataInicio) {
        return dataInicio;
      }
    }

    if (tasks && tasks.length > 0) {
      const tasksWithDates = tasks.filter(task => task.dataInicio && task.dataInicio.trim() !== '');
      if (tasksWithDates.length > 0) {
        try {
          let firstValidDate: Date | null = null;
          for (const task of tasksWithDates) {
            const date = parseLocalDate(task.dataInicio);
            if (date) {
              firstValidDate = date;
              break;
            }
          }

          if (!firstValidDate) {
            return null;
          }

          const earliestDate = tasksWithDates.reduce((earliest: Date, task) => {
            const taskDate = parseLocalDate(task.dataInicio);
            if (!taskDate) {
              return earliest;
            }
            return taskDate < earliest ? taskDate : earliest;
          }, firstValidDate);

          return earliestDate;
        } catch (error) {
          console.warn('Erro ao calcular data de início baseada em tarefas:', error);
        }
      }
    }

    if (obra?.createdAt) {
      const createdDate = parseLocalDate(obra.createdAt as string);
      if (createdDate) {
        return createdDate;
      }
    }

    return null;
  };

  const loadTasks = async () => {
    if (!obraId) return;

    setIsLoadingTasks(true);
    try {
      let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
      const etapasResponse = await fetch(`${baseUrl}/api/tarefas/etapas/obra/${obraId}`);

      let etapasCarregadas: any[] = [];
      if (etapasResponse.ok) {
        etapasCarregadas = await etapasResponse.json();
        if (etapasCarregadas.length === 0) {
          const etapasPadrao = ["Homologação", "Compras", "Execução", "Finalização", "Entrega"];
          etapasCarregadas = etapasPadrao.map((nome, index) => ({
            id: `mock-${index}`,
            nome: nome,
            ordem: index + 1,
            obraId: obraId
          }));
        }
        
        setEtapasDisponiveis(etapasCarregadas);
        console.log('✅ Etapas disponíveis:', etapasCarregadas);
      } else {
        // Usar etapas mockadas como fallback
        const etapasPadrao = ["Homologação", "Compras", "Execução", "Finalização", "Entrega"];
        const etapasMock = etapasPadrao.map((nome, index) => ({
          id: `mock-${index}`,
          nome: nome,
          ordem: index + 1,
          obraId: obraId
        }));
        setEtapasDisponiveis(etapasMock);
      }
      const response = await fetch(`${baseUrl}/api/tarefas/obra/${obraId}`);
      if (response.ok) {
        const dbTasks = await response.json();

        // Ler o mapeamento atualizado do localStorage
        const currentMap = typeof window !== 'undefined' 
          ? JSON.parse(localStorage.getItem(`tarefa-etapa-map-${obraId}`) || '{}')
          : {};

        const convertedTasks: Task[] = dbTasks.map((dbTask: any) => {
          // Tentar encontrar a etapa pelo ID primeiro, depois pelo nome, depois pelo mapeamento local
          let etapaNome = 'Homologação';
          if (dbTask.etapaObraId && etapasCarregadas.length > 0) {
            const etapaEncontrada = etapasCarregadas.find((e: any) => e.id === dbTask.etapaObraId);
            if (etapaEncontrada) {
              etapaNome = etapaEncontrada.nome;
            }
          } else if (dbTask.etapaObraNome) {
            etapaNome = dbTask.etapaObraNome;
          } else if (currentMap[dbTask.id.toString()]) {
            // Usar o mapeamento local salvo anteriormente
            etapaNome = currentMap[dbTask.id.toString()];
          }

          return {
            id: dbTask.id.toString(),
            nomeTarefa: dbTask.nome,
            selecionarEtapa: etapaNome,
            dataInicio: dbTask.dataInicio,
            dataFim: dbTask.dataFim,
            selecionarResponsavel: dbTask.responsavelId?.toString() || '',
            adicionarDependencia: [],
            progresso: typeof dbTask.progresso === 'number' ? dbTask.progresso : 0,
            status: dbTask.status || 'PENDENTE',
          };
        });
        setTasks(convertedTasks);
      } else {
        console.warn(`⚠️ Falha ao carregar tarefas: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      toast.error('Erro ao carregar dados. Verifique sua conexão.');
    } finally {
      setIsLoadingTasks(false);
    }
  };


  useEffect(() => {
    loadTasks();
  }, [obraId]);

  const addNewTask = async () => {
    if (!newTask.nomeTarefa?.trim()) {
      toast.warning("O nome da tarefa é obrigatório.");
      return;
    }

    // buscar a etapa selecionada
    let etapaObraId = null;

    console.log('Criando nova tarefa:', {
      nomeTarefa: newTask.nomeTarefa,
      etapaSelecionada: newTask.selecionarEtapa,
      etapasDisponiveis,
      etapasDisponiveisLength: etapasDisponiveis?.length || 0,
      progresso: newTask.progresso
    });

    if (newTask.selecionarEtapa) {
      // se há etapas disponíveis da API, buscar o ID
      if (etapasDisponiveis && etapasDisponiveis.length > 0) {
        const etapaSelecionada = etapasDisponiveis.find(etapa => etapa.nome === newTask.selecionarEtapa);

        if (etapaSelecionada) {
          etapaObraId = etapaSelecionada.id;
          // Se for etapa mockada (id começa com 'mock-'), criar no backend
          if (typeof etapaObraId === 'string' && etapaObraId.startsWith('mock-')) {
            console.log('Etapa mockada, criando no backend:', { nome: etapaSelecionada.nome });
            try {
              let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
              const createEtapaResponse = await fetch(`${baseUrl}/api/obras/${obraId}/etapas`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Accept': 'application/json'
                },
                body: JSON.stringify({
                  nome: etapaSelecionada.nome,
                  ordem: etapaSelecionada.ordem
                }),
              });
              
              if (createEtapaResponse.ok) {
                const etapaCriada = await createEtapaResponse.json();
                etapaObraId = etapaCriada.id;
                console.log('Etapa criada no backend:', etapaCriada);
                // Atualizar o array de etapas disponíveis
                setEtapasDisponiveis(prev => prev.map(e => 
                  e.id === etapaSelecionada.id ? etapaCriada : e
                ));
              } else {
                console.warn('Falha ao criar etapa no backend');
                etapaObraId = null;
              }
            } catch (error) {
              console.error('Erro ao criar etapa:', error);
              etapaObraId = null;
            }
          } else {
            console.log('Etapa encontrada:', { nome: etapaSelecionada.nome, id: etapaObraId });
          }
        } else {
          console.error('Etapa não encontrada:', newTask.selecionarEtapa);
          toast.error(`Etapa "${newTask.selecionarEtapa}" não encontrada. Tente recarregar a página.`);
          return;
        }
      } else {
        console.warn('Nenhuma etapa disponível, criando tarefa sem etapa');
        // se não há etapas disponíveis, criar a tarefa sem etapa específica
        etapaObraId = null;
      }
    }

    try {
      const dataInicio = newTask.dataInicio || new Date().toISOString().split('T')[0];
      const dataFim = newTask.dataFim || dataInicio;

      if (new Date(dataFim) < new Date(dataInicio)) {
        toast.error("A data de fim não pode ser anterior à data de início.");
        return;
      }

      const progressoValue = typeof newTask.progresso === 'number' ? newTask.progresso : 0;

      const taskData = {
        nome: newTask.nomeTarefa,
        dataInicio: dataInicio,
        dataFim: dataFim,
        obraId: obraId,
        etapaObraId: etapaObraId,
        responsavelId: newTask.selecionarResponsavel ? parseInt(newTask.selecionarResponsavel, 10) : null,
        progresso: progressoValue,
      };

      console.log('Dados da tarefa para enviar:', taskData);

      let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
      const response = await fetch(`${baseUrl}/api/tarefas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(taskData),
      });


      if (!response.ok) {
        let errorMessage = `Erro ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || JSON.stringify(errorData);
          console.error('Erro ao criar tarefa:', errorData);
        } catch {
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
          console.error('Erro ao criar tarefa (text):', errorText);
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('Tarefa criada com sucesso:', result);

      // Salvar o mapeamento de tarefa -> etapa localmente
      if (result.id && newTask.selecionarEtapa) {
        saveTarefaEtapaMapping(result.id.toString(), newTask.selecionarEtapa);
      }

      // Se o progresso não foi salvo na criação, tentar atualizar separadamente
      if (progressoValue > 0 && result.id) {
        try {
          const progressResponse = await fetch(`${baseUrl}/api/tarefas/${result.id}/progresso`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({ progresso: progressoValue }),
          });

          if (!progressResponse.ok) {
            console.warn('Falha ao atualizar progresso inicial:', await progressResponse.text());
          } else {
            console.log('Progresso inicial atualizado com sucesso');
          }
        } catch (progressError) {
          console.error('Erro ao atualizar progresso inicial:', progressError);
        }
      }

      toast.success("Tarefa criada com sucesso!");
      await loadTasks();
      setNewTask({});
      setShowNewTaskForm(false);

    } catch (error: any) {
      toast.error(`Erro ao criar tarefa: ${error.message || 'Tente novamente.'}`);
    }
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(currentTasks =>
      currentTasks.map(task =>
        task.id === taskId ? { ...task, ...updates } : task
      )
    );
  };

  const deleteTask = async (taskId: string) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    if (!taskToDelete) return;

    const originalTasks = [...tasks];
    setTasks(currentTasks => currentTasks.filter(task => task.id !== taskId));

    toast.info(`Tarefa "${taskToDelete.nomeTarefa}" removida.`, {
      action: { label: "Desfazer", onClick: () => setTasks(originalTasks) },
      duration: 5000
    });

    if (!taskId.startsWith('temp_')) {
      try {
        let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
        const response = await fetch(`${baseUrl}/api/tarefas/${taskId}`, { method: 'DELETE' });
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || `Erro ${response.status}`);
        }
      } catch (error: any) {
        toast.error(`Erro ao deletar tarefa "${taskToDelete.nomeTarefa}": ${error.message}`);
        setTasks(originalTasks);
      }
    }
  };

  const startEditing = (taskId: string) => {
    if (editingTask && editingTask !== taskId) {
      console.log("Switching edit target, potentially discarding changes for", editingTask);
    }
    setEditingTask(taskId);
  };

  const saveTask = async (taskId: string) => {
    const taskToSave = tasks.find(t => t.id === taskId);
    if (!taskToSave) {
      toast.error("Erro: Tarefa não encontrada para salvar.");
      setEditingTask(null);
      return;
    }

    const etapaSelecionada = etapasDisponiveis?.find(etapa => etapa.nome === taskToSave.selecionarEtapa);
    let etapaObraId = etapaSelecionada ? etapaSelecionada.id : null;
    
    // Se for etapa mockada, criar no backend
    if (etapaObraId && typeof etapaObraId === 'string' && etapaObraId.startsWith('mock-')) {
      console.log('Etapa mockada, criando no backend');
      try {
        let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
        const createEtapaResponse = await fetch(`${baseUrl}/api/obras/${obraId}/etapas`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            nome: etapaSelecionada.nome,
            ordem: etapaSelecionada.ordem
          }),
        });
        
        if (createEtapaResponse.ok) {
          const etapaCriada = await createEtapaResponse.json();
          etapaObraId = etapaCriada.id;
          console.log('Etapa criada no backend:', etapaCriada);
          setEtapasDisponiveis(prev => prev.map(e => 
            e.id === etapaSelecionada.id ? etapaCriada : e
          ));
        } else {
          console.warn('Falha ao criar etapa');
          etapaObraId = null;
        }
      } catch (error) {
        console.error('Erro ao criar etapa:', error);
        etapaObraId = null;
      }
    }


    if (taskToSave.dataInicio && taskToSave.dataFim && new Date(taskToSave.dataFim) < new Date(taskToSave.dataInicio)) {
      toast.error("A data de fim não pode ser anterior à data de início.");
      return;
    }

    const taskDataToUpdate: UpdateTarefaRequest = {
      nome: taskToSave.nomeTarefa,
      dataInicio: taskToSave.dataInicio || undefined,
      dataFim: taskToSave.dataFim || undefined,
      etapaObraId: etapaObraId ? Number(etapaObraId) : undefined,
      responsavelId: taskToSave.selecionarResponsavel ? parseInt(taskToSave.selecionarResponsavel, 10) : undefined,
    };

    const progressData: UpdateProgressoRequest = {
      progresso: Number.isFinite(taskToSave.progresso) ? taskToSave.progresso : 0,
    };


    updateTaskMutate({ id: Number(taskId), data: taskDataToUpdate }, {
      onSuccess: (data, variables) => {

        // Atualizar a tarefa localmente de forma otimista
        if (taskToSave.selecionarEtapa) {
          saveTarefaEtapaMapping(taskId, taskToSave.selecionarEtapa);
          // Atualizar imediatamente no estado local
          setTasks(currentTasks =>
            currentTasks.map(t =>
              t.id === taskId ? { ...t, selecionarEtapa: taskToSave.selecionarEtapa } : t
            )
          );
        }
        
        // Só atualizar progresso se a tarefa foi salva com sucesso
        updateProgressoMutate({ id: Number(taskId), data: progressData });
      },
      onError: (error) => {
        setEditingTask(null);
      }
    });
  };

  const fetchTaskFromServer = async (taskId: string): Promise<Task | null> => {
    try {
      let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
      const response = await fetch(`${baseUrl}/api/tarefas/${taskId}`);
      if (!response.ok) throw new Error(`Erro ${response.status}`);
      const dbTask = await response.json();
      
      // Tentar encontrar a etapa pelo ID primeiro, depois pelo nome
      let etapaNome = 'Etapa Padrão';
      if (dbTask.etapaObraId && etapasDisponiveis.length > 0) {
        const etapaEncontrada = etapasDisponiveis.find(e => e.id === dbTask.etapaObraId);
        if (etapaEncontrada) {
          etapaNome = etapaEncontrada.nome;
        }
      } else if (dbTask.etapaObraNome) {
        etapaNome = dbTask.etapaObraNome;
      }

      return {
        id: dbTask.id.toString(),
        nomeTarefa: dbTask.nome || 'Nome Indefinido',
        selecionarEtapa: etapaNome,
        dataInicio: dbTask.dataInicio ? dbTask.dataInicio.split('T')[0] : '',
        dataFim: dbTask.dataFim ? dbTask.dataFim.split('T')[0] : '',
        selecionarResponsavel: dbTask.responsavelId?.toString() || '',
        adicionarDependencia: dbTask.dependencias?.map(String) || [],
        progresso: dbTask.progresso ?? 0,
        status: dbTask.status || 'PENDENTE'
      };
    } catch (error: any) {
      toast.error(`Não foi possível recarregar a tarefa: ${error.message}`);
      return null;
    }
  };


  const cancelEditing = async (taskId: string) => {
    const originalTask = await fetchTaskFromServer(taskId);
    if (originalTask) {
      setTasks(currentTasks => currentTasks.map(t => t.id === taskId ? originalTask : t));
    } else {
      await loadTasks();
    }
    setEditingTask(null);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gradient-to-br from-gray-50 to-gray-100/50">
      {/* Header com breadcrumb aprimorado */}
      <div className="px-6 md:px-8 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="gap-2 hover:bg-gray-100 transition-colors shrink-0 w-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline"></span>
          </Button>
          {obra && (
            <div className="flex-1 min-w-0 overflow-hidden">
              <h1 className="text-xl font-bold text-gray-900 truncate">{String(obra.nome ?? '')}</h1>
              <p className="text-sm text-gray-500 truncate">Detalhes da obra</p>
            </div>
          )}
          {/* Botão para visuzalizar ocorrências */}
          <Button
            variant="default"
            onClick={() => {
              router.push(`/main/projects/${obraId}/ocorrencias`);
            }}
            className="gap-1 transition-colors shrink-0 px-2.5 py-1 h-7 text-xs font-medium w-auto bg-orange-600 text-white hover:bg-orange-700 focus:ring-2 focus:ring-orange-300"
          >
            <AlertTriangle className="w-3 h-3" />
            <span className="hidden sm:inline">Ocorrências</span>
          </Button>
          {/* Botão para visualizar Gantt */}
          <Button
            variant="default"
            onClick={() => {
              router.push(`/main/projects/${obraId}/gantt`);
            }}
            className="gap-1 transition-colors shrink-0 px-2.5 py-1 h-7 text-xs font-medium w-auto"
          >
            <BarChart3 className="w-3 h-3" />
            <span className="hidden sm:inline">Cronograma</span>
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6">
        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-64 gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
            <p className="text-sm text-gray-500 font-medium">Carregando detalhes...</p>
          </div>
        ) : !obra ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <Building2 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Obra não encontrada</h3>
            <p className="text-sm text-gray-500">A obra que você está procurando não existe ou foi removida.</p>
          </div>
        ) : (
          <div className="space-y-6 w-full">
            {/* Card de informações da obra - Design melhorado */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  Informações da Obra
                </h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                {/* Card Cliente */}
                <div className="space-y-2 p-4 rounded-lg bg-gray-50 border border-gray-100 hover:bg-gray-100/50 transition-colors">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
                    <User className="w-4 h-4" />
                    Cliente
                  </div>
                  <p className="text-base font-semibold text-gray-900 truncate" title={(obra?.cliente as any)?.nome ?? "Não informado"}>
                    {(obra?.cliente as any)?.nome ?? "Não informado"}
                  </p>
                </div>

                {/* Card Data de Início */}
                <div className="space-y-2 p-4 rounded-lg bg-gray-50 border border-gray-100 hover:bg-gray-100/50 transition-colors">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
                    <Calendar className="w-4 h-4" />
                    Data de Início
                  </div>
                  <p className="text-base font-semibold text-gray-900">
                    {(() => {
                      const dataInicio = getObraDataInicio();
                      return dataInicio ? dataInicio.toLocaleDateString("pt-BR", {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      }) : "-";
                    })()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {obra?.dataInicio ? 'Data cadastrada da obra' :
                      tasks && tasks.length > 0 ? 'Baseado na primeira tarefa' :
                        'Baseado no cadastro'}
                  </p>
                </div>

                {/* Card Data de Cadastro */}
                <div className="space-y-2 p-4 rounded-lg bg-gray-50 border border-gray-100 hover:bg-gray-100/50 transition-colors">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
                    <Calendar className="w-4 h-4" />
                    Data de Cadastro
                  </div>
                  <p className="text-base font-semibold text-gray-900">
                    {(() => {
                      const dataCadastro = obra?.createdAt ? parseLocalDate(obra.createdAt as string) : null;
                      return dataCadastro ? dataCadastro.toLocaleDateString("pt-BR", {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      }) : "-";
                    })()}
                  </p>
                </div>

                {/* Card Tipo */}
                <div className="space-y-2 p-4 rounded-lg bg-gray-50 border border-gray-100 hover:bg-gray-100/50 transition-colors">
                  <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                    Tipo de Obra
                  </div>
                  <p className="text-base font-semibold text-gray-900">
                    {String(obra?.tipoObra ?? "-")}
                  </p>
                </div>

                {/* Card Status - Destaque */}
                <div className="space-y-2 p-4 rounded-lg bg-gray-50 border border-gray-100 hover:bg-gray-100/50 transition-colors">
                  <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                    Status
                  </div>
                  <span className={`inline-flex items-center justify-center px-3 py-1 rounded-lg text-xs font-semibold w-fit ${obra?.statusObra === 'CONCLUIDA' ? 'bg-green-100 text-green-700 border border-green-200' :
                    obra?.statusObra === 'EM_PLANEJAMENTO' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                      obra?.statusObra === 'EM_ANDAMENTO' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                        'bg-gray-100 text-gray-700 border border-gray-200'}`}>
                    {String(obra?.statusObra === 'EM_PLANEJAMENTO' ? 'Planejamento' :
                      obra?.statusObra === 'CONCLUIDA' ? 'Concluída' :
                        obra?.statusObra === 'EM_ANDAMENTO' ? 'Em Andamento' :
                          obra?.statusObra ?? "Não definido")}
                  </span>
                </div>
              </div>
            </div>

            {/* Seção de Tarefas - Design aprimorado */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Cronograma de Tarefas</h3>
                    <p className="text-sm text-gray-600">{tasks.length} {tasks.length === 1 ? 'tarefa' : 'tarefas'} cadastrada{tasks.length === 1 ? '' : 's'}</p>
                  </div>
                </div>
                <Button
                  onClick={() => { if (editingTask) setEditingTask(null); setNewTask({}); setShowNewTaskForm(true); }}
                  disabled={showNewTaskForm || !!editingTask}
                  className="gap-1 shadow-sm hover:shadow transition-shadow px-2.5 py-1 h-7 text-xs font-medium w-auto"
                >
                  <Plus className="w-3 h-3" />
                  <span className="hidden sm:inline">Nova Tarefa</span>
                </Button>
              </div>

              {/* Formulário para nova tarefa - Design melhorado */}
              {showNewTaskForm && (
                <div className="m-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200 shadow-md">
                  <div className="flex items-center justify-between mb-5">
                    <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <Plus className="w-5 h-5 text-primary" />
                      Nova Tarefa
                    </h4>
                    <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm">
                      * Campos obrigatórios
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                        Nome da Tarefa <span className="text-red-500">*</span>
                      </Label>
                      <input
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm hover:border-gray-400"
                        placeholder="Ex: Levantamento topográfico"
                        value={newTask.nomeTarefa || ""}
                        onChange={(e) => setNewTask({ ...newTask, nomeTarefa: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Etapa</Label>
                      <select
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm hover:border-gray-400"
                        value={newTask.selecionarEtapa || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setNewTask({ ...newTask, selecionarEtapa: value });
                        }}
                      >
                        <option value="">Selecione a etapa</option>
                        {etapasDisponiveis.map((etapa) => (
                          <option key={etapa.id} value={etapa.nome}>
                            {etapa.nome}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Responsável</Label>
                      <select
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm hover:border-gray-400"
                        value={newTask.selecionarResponsavel || ""}
                        onChange={(e) => setNewTask({ ...newTask, selecionarResponsavel: e.target.value })}
                        disabled={isLoadingUsers}
                      >
                        <option value="">{isLoadingUsers ? "Carregando..." : "Selecione o responsável"}</option>
                        {users.map((user) => (
                          <option key={user.id} value={user.id?.toString()}>
                            {user.nome}{user.roleName ? ` - ${user.roleName}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Data de Início</Label>
                      <input
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm hover:border-gray-400"
                        type="date"
                        value={newTask.dataInicio || ""}
                        onChange={(e) => setNewTask({ ...newTask, dataInicio: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Data de Fim</Label>
                      <input
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm hover:border-gray-400"
                        type="date"
                        value={newTask.dataFim || ""}
                        onChange={(e) => setNewTask({ ...newTask, dataFim: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Progresso (%)</Label>
                      <div className="relative">
                        <input
                          className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm hover:border-gray-400"
                          type="number"
                          min="0"
                          max="100"
                          value={newTask.progresso || 0}
                          onChange={(e) => setNewTask({ ...newTask, progresso: parseInt(e.target.value) || 0 })}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">%</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-gray-700">Dependências</Label>
                      <select
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        value=""
                        onChange={(e) => {
                          const value = e.target.value;
                          if (!value) return;
                          const currentDeps = newTask.adicionarDependencia || [];
                          if (!currentDeps.includes(value)) {
                            setNewTask({ ...newTask, adicionarDependencia: [...currentDeps, value] });
                          }
                          e.target.value = ""; // Reset selection
                        }}
                      >
                        <option value="">Adicionar dependência</option>
                        {tasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.nomeTarefa}
                          </option>
                        ))}
                      </select>
                      {newTask.adicionarDependencia && newTask.adicionarDependencia.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {newTask.adicionarDependencia.map((depId) => {
                            const depTask = tasks.find(t => t.id === depId);
                            return (
                              <span key={depId} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                {depTask?.nomeTarefa}
                                <button
                                  onClick={() => {
                                    const newDeps = newTask.adicionarDependencia?.filter(id => id !== depId) || [];
                                    setNewTask({ ...newTask, adicionarDependencia: newDeps });
                                  }}
                                  className="ml-1 hover:text-blue-600"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-end mt-6 gap-3 pt-5 border-t-2 border-blue-200">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowNewTaskForm(false);
                        setNewTask({});
                      }}
                      className="gap-2 hover:bg-gray-100"
                    >
                      <X className="w-4 h-4" />
                      Cancelar
                    </Button>
                    <Button
                      onClick={addNewTask}
                      className="gap-2 shadow-md hover:shadow-lg transition-shadow"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar Tarefa
                    </Button>
                  </div>
                </div>
              )}

              <div className="p-4 space-y-3">
                {isLoadingTasks ? (
                  <div className="flex flex-col justify-center items-center py-16 text-sm text-gray-500 gap-3">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="font-medium">Carregando tarefas...</p>
                  </div>
                ) : tasks.length === 0 ? (
                  <div className="text-center py-16 px-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                      <Calendar className="w-8 h-8 text-gray-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 mb-1">Nenhuma tarefa cadastrada</h4>
                    <p className="text-sm text-gray-500">Clique em "Nova Tarefa" para começar</p>
                  </div>
                ) : (
                  tasks.map((task) => (
                    <div key={task.id} className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-primary/30 hover:shadow-md transition-all group">
                      {editingTask === task.id ? (
                        <div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 mb-4">
                            <div className="space-y-1">
                              <Label htmlFor={`editTaskName-${task.id}`} className="text-xs font-medium text-gray-700">Nome *</Label>
                              <input id={`editTaskName-${task.id}`} value={task.nomeTarefa} onChange={(e) => updateTask(task.id, { nomeTarefa: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm" />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`editTaskEtapa-${task.id}`} className="text-xs font-medium text-gray-700">Etapa</Label>
                              <Select name={`editTaskEtapa-${task.id}`} value={task.selecionarEtapa} onValueChange={(v) => updateTask(task.id, { selecionarEtapa: v })}>
                                <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm">
                                  <SelectValue placeholder="Selecione a etapa" />
                                </SelectTrigger>
                                <SelectContent>
                                  {etapasDisponiveis.map(e => <SelectItem key={e.id} value={e.nome}>{e.nome}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`editTaskResp-${task.id}`} className="text-xs font-medium text-gray-700">Responsável</Label>
                              <Select name={`editTaskResp-${task.id}`} value={task.selecionarResponsavel} onValueChange={(v) => updateTask(task.id, { selecionarResponsavel: v })} disabled={isLoadingUsers}>
                                <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm">
                                  <SelectValue placeholder={isLoadingUsers ? "Carregando..." : "Selecione o responsável"} />
                                </SelectTrigger>
                                <SelectContent>
                                  {users.map(u => <SelectItem key={u.id} value={u.id?.toString() || ''}>{u.nome}{u.roleName ? ` - ${u.roleName}` : ''}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`editTaskInicio-${task.id}`} className="text-xs font-medium text-gray-700">Início</Label>
                              <input id={`editTaskInicio-${task.id}`} type="date" value={task.dataInicio} onChange={(e) => updateTask(task.id, { dataInicio: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm" />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`editTaskFim-${task.id}`} className="text-xs font-medium text-gray-700">Fim</Label>
                              <input id={`editTaskFim-${task.id}`} type="date" value={task.dataFim} onChange={(e) => updateTask(task.id, { dataFim: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm" />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`editTaskProg-${task.id}`} className="text-xs font-medium text-gray-700">Progresso (%)</Label>
                              <input id={`editTaskProg-${task.id}`} type="number" min="0" max="100" value={task.progresso} onChange={(e) => { const val = parseInt(e.target.value, 10); updateTask(task.id, { progresso: isNaN(val) ? 0 : Math.max(0, Math.min(100, val)) }); }} className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm" />
                            </div>
                            <div className="space-y-1 lg:col-span-2 xl:col-span-3 2xl:col-span-4">
                              <Label htmlFor={`editTaskDeps-${task.id}`} className="text-xs font-medium text-gray-700">Dependências</Label>
                              <Select name={`editTaskDeps-${task.id}`} value="" onValueChange={(value) => { if (value && !(task.adicionarDependencia || []).includes(value)) { updateTask(task.id, { adicionarDependencia: [...(task.adicionarDependencia || []), value] }); } }}>
                                <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm">
                                  <SelectValue placeholder="Adicionar dependência" />
                                </SelectTrigger>
                                <SelectContent>
                                  {tasks.filter(t => t.id !== task.id && !(task.adicionarDependencia || []).includes(t.id)).map((otherTask) => <SelectItem key={otherTask.id} value={otherTask.id}>{otherTask.nomeTarefa}</SelectItem>)}
                                </SelectContent>
                              </Select>
                              {task.adicionarDependencia.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {task.adicionarDependencia.map((depId) => {
                                    const depTask = tasks.find(t => t.id === depId);
                                    return (
                                      <span key={depId} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-100 text-blue-800 text-xs rounded">
                                        {depTask?.nomeTarefa || `ID: ${depId}`}
                                        <button type="button" onClick={() => updateTask(task.id, { adicionarDependencia: task.adicionarDependencia.filter(id => id !== depId) })} className="ml-0.5 hover:text-blue-600"> <X className="w-3 h-3" /> </button>
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-end mt-3 gap-2 pt-3 border-t border-gray-100">
                            <Button variant="ghost" size="sm" onClick={() => cancelEditing(task.id)}>Cancelar</Button>
                            <Button size="sm" onClick={() => saveTask(task.id)} disabled={isUpdatingTask}>
                              {isUpdatingTask ? <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Salvando...</> : 'Salvar'}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-4">
                          {/* Header da tarefa */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <h4 className="font-bold text-gray-900 text-base mb-1 flex items-center gap-2" title={task.nomeTarefa}>
                                {task.nomeTarefa}
                              </h4>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                                  {task.selecionarEtapa}
                                </span>
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm ${task.status === 'CONCLUIDA' ? 'bg-green-500 text-white' :
                                  task.status === 'EM_ANDAMENTO' ? 'bg-blue-500 text-white' :
                                    task.status === 'BLOQUEADA' ? 'bg-red-500 text-white' :
                                      'bg-gray-400 text-white'
                                  }`}>
                                  {statusTarefas.find(s => s.value === task.status)?.label || task.status}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-9 w-9 p-0 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                onClick={() => startEditing(task.id)}
                                title="Editar tarefa"
                              >
                                <Edit3 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-9 w-9 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                onClick={() => deleteTask(task.id)}
                                title="Excluir tarefa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-9 w-9 p-0 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                onClick={() => {
                                  setNovaOcorrencia({ tipoOcorrencia: '', descricao: '', nivelUrgencia: '', status: 'ABERTA' });
                                  setOcorrenciaFormTaskId(task.id);
                                }}
                                title="Reportar ocorrência"
                              >
                                <ListPlus className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Grid de informações */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Responsável</p>
                              <p className="text-gray-900 font-medium truncate" title={users.find(u => u.id?.toString() === task.selecionarResponsavel)?.nome}>
                                {users.find(u => u.id?.toString() === task.selecionarResponsavel)?.nome || <span className="italic text-gray-400">Não atribuído</span>}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Início</p>
                              <p className="text-gray-900 font-medium">
                                {task.dataInicio ? new Date(task.dataInicio + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '-'}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Fim</p>
                              <p className="text-gray-900 font-medium">
                                {task.dataFim ? new Date(task.dataFim + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '-'}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Progresso</p>
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-300 ${task.progresso === 100 ? 'bg-green-500' :
                                      task.progresso > 0 ? 'bg-primary' :
                                        'bg-gray-300'
                                      }`}
                                    style={{ width: `${task.progresso}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs font-bold text-gray-700 min-w-[2.5rem] text-right">{task.progresso}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Formulário de ocorrência */}
                      {ocorrenciaFormTaskId === task.id && (
                        <div className="bg-orange-50 rounded-md p-4 mt-4 border border-orange-200 shadow-sm">
                          <div className="flex justify-between items-center mb-3">
                            <h4 className="text-sm font-medium text-orange-800">Reportar Ocorrência</h4>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <Label htmlFor={`ocorTipo-${task.id}`} className="text-xs font-medium text-gray-700">Tipo *</Label>
                              <Select name={`ocorTipo-${task.id}`} value={novaOcorrencia.tipoOcorrencia} onValueChange={v => setNovaOcorrencia({ ...novaOcorrencia, tipoOcorrencia: v })}>
                                <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {tipoOcorrencia.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`ocorUrgencia-${task.id}`} className="text-xs font-medium text-gray-700">Urgência *</Label>
                              <Select name={`ocorUrgencia-${task.id}`} value={novaOcorrencia.nivelUrgencia} onValueChange={v => setNovaOcorrencia({ ...novaOcorrencia, nivelUrgencia: v })}>
                                <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {nivelUrgencia.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1 md:col-span-2">
                              <Label htmlFor={`ocorDesc-${task.id}`} className="text-xs font-medium text-gray-700">Descrição *</Label>
                              <Textarea id={`ocorDesc-${task.id}`} name={`ocorDesc-${task.id}`} value={novaOcorrencia.descricao} onChange={(e) => setNovaOcorrencia({ ...novaOcorrencia, descricao: e.target.value })} placeholder="Descreva o problema..." className="min-h-[60px]" />
                            </div>
                          </div>
                          <div className="flex items-center justify-end mt-4 gap-2 pt-3 border-t border-orange-100">
                            <Button variant="ghost" size="sm" onClick={() => setOcorrenciaFormTaskId(null)}>Cancelar</Button>
                            <Button size="sm" onClick={() => handleReportarOcorrencia(task.id)} disabled={ocorrenciaLoading} className="bg-orange-600 hover:bg-orange-700 text-white">
                              {ocorrenciaLoading ? <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Reportando...</> : 'Reportar'}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Visualização do cronograma - Design aprimorado */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <ListPlus className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Visualização do Cronograma</h3>
                    <p className="text-sm text-gray-600">Linha do tempo das tarefas</p>
                  </div>
                </div>
              </div>
              <div className="p-6 overflow-x-auto bg-gradient-to-br from-gray-50/50 to-white">
                <div className="min-w-[700px]">
                  <div className="grid grid-cols-10 gap-4 mb-4 text-xs font-bold text-gray-600 uppercase tracking-wider bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                    <div className="col-span-3">Tarefa</div>
                    <div className="col-span-2 text-center">Início</div>
                    <div className="col-span-2 text-center">Término</div>
                    <div className="col-span-1 text-center">Duração</div>
                    <div className="col-span-2 text-center">Progresso</div>
                  </div>
                  {isLoadingTasks ? (
                    <div className="text-center py-12 text-sm text-gray-500">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                      <p>Carregando...</p>
                    </div>
                  ) :
                    tasks.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                          <Calendar className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-sm font-medium text-gray-600">Nenhuma tarefa para exibir</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {tasks.map((task) => {
                          const startDateValid = task.dataInicio && !isNaN(new Date(task.dataInicio + 'T00:00:00').getTime());
                          const endDateValid = task.dataFim && !isNaN(new Date(task.dataFim + 'T00:00:00').getTime());
                          const startDate = startDateValid ? new Date(task.dataInicio + 'T00:00:00') : null;
                          const endDate = endDateValid ? new Date(task.dataFim + 'T00:00:00') : null;
                          let duration = '-';
                          if (startDate && endDate && startDate <= endDate) {
                            const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                            duration = `${diffDays} dia${diffDays > 1 ? 's' : ''}`;
                          } else if (startDate && !endDate) { duration = '1 dia'; }
                          else if (!startDate || (startDate && endDate && startDate > endDate)) { duration = 'Indefinido'; }
                          const progress = task.progresso ?? 0;

                          return (
                            <div key={`${task.id}-gantt`} className="grid grid-cols-10 gap-4 items-center text-sm py-4 bg-white rounded-lg border border-gray-200 px-4 hover:border-primary/30 hover:shadow-md transition-all">
                              <div className="col-span-3">
                                <p className="font-bold text-gray-900 truncate mb-0.5" title={task.nomeTarefa}>{task.nomeTarefa}</p>
                                <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                                  {task.selecionarEtapa}
                                </span>
                              </div>
                              <div className="col-span-2 text-center">
                                <p className="font-semibold text-gray-900">
                                  {startDate ? startDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '-'}
                                </p>
                              </div>
                              <div className="col-span-2 text-center">
                                <p className="font-semibold text-gray-900">
                                  {endDate ? endDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '-'}
                                </p>
                              </div>
                              <div className="col-span-1 text-center">
                                <span className="inline-block px-2 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-bold">
                                  {duration}
                                </span>
                              </div>
                              <div className="col-span-2">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all ${progress === 100 ? 'bg-green-500' :
                                        progress > 0 ? 'bg-primary' :
                                          'bg-gray-300'
                                        }`}
                                      style={{ width: `${progress}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs font-bold text-gray-700 min-w-[2.5rem] text-right">{progress}%</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}