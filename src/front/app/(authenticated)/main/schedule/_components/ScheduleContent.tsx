"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  CalendarDays, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Building2,
  Clock,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  LogIn
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { CalendarView } from "./CalendarView";
import { TaskList } from "./TaskList";
import { api } from "@/app/lib/api";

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

export function ScheduleContent() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedObra, setSelectedObra] = useState<number | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [obras, setObras] = useState<Obra[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthError, setIsAuthError] = useState(false);

  // buscar tarefas e obras da API
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // buscar obras
      const obrasData: Obra[] = await api('/api/obras');
      setObras(Array.isArray(obrasData) ? obrasData : []);

      // determinar quais obras buscar tarefas
      const obraIdsParaBuscar: number[] = (() => {
        if (selectedObra) return [selectedObra];
        return (Array.isArray(obrasData) ? obrasData : []).map((o) => o.id);
      })();

      // se não houver obras, não há tarefas
      if (obraIdsParaBuscar.length === 0) {
        setTarefas([]);
        return;
      }

      // buscar tarefas por obra
      const listasPorObra = await Promise.all(
        obraIdsParaBuscar.map((obraId) => api(`/api/tarefas/obra/${obraId}`))
      );
      const tarefasData = listasPorObra
        .flat()
        .filter(Boolean)
        .map((t: any) => ({
          id: t.id,
          nome: t.nome,
          dataInicio: t.dataInicio,
          dataFim: t.dataFim,
          status: t.status,
          progresso: t.progresso ?? 0,
          obra: t.obraId ? { id: t.obraId, nome: t.obraNome } : undefined,
          usuarioResponsavel: t.responsavelId ? { id: t.responsavelId, nome: t.responsavelNome } : undefined,
          etapaObra: t.etapaObraId ? { id: t.etapaObraId, nome: t.etapaObraNome } : undefined,
        })) as Tarefa[];

  setTarefas(Array.isArray(tarefasData) ? tarefasData : []);
    } catch (err: any) {

      let errorMessage = 'Erro ao carregar dados da agenda';
      let authError = false;
      
      if (err.message?.includes('JWT') || err.message?.includes('compact')) {
        errorMessage = 'Sua sessão expirou ou é inválida. Por favor, faça login novamente.';
        authError = true;
      } else if (err.message?.includes('Network') || err.message?.includes('Failed to fetch')) {
        errorMessage = 'Erro de conexão. Verifique se o backend está rodando na porta 8080.';
      } else if (err.message?.includes('500')) {
        errorMessage = 'Erro no servidor. Tente novamente em alguns instantes.';
      } else if (err.message?.includes('401') || err.message?.includes('403')) {
        errorMessage = 'Acesso não autorizado. Faça login novamente.';
        authError = true;
      }
      
      setError(errorMessage);
      setIsAuthError(authError);
      setTarefas([]);
      setObras([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // filtrar tarefas
  const tarefasFiltradas = useMemo(() => {
    return tarefas.filter((tarefa) => {
      // filtro de busca por nome
      const matchSearch = tarefa.nome?.toLowerCase().includes(searchTerm.toLowerCase());
      
      // filtro por obra
      const matchObra = !selectedObra || tarefa.obra?.id === selectedObra;
      
      // filtro por status
      const matchStatus = !selectedStatus || tarefa.status === selectedStatus;

      return matchSearch && matchObra && matchStatus;
    });
  }, [tarefas, searchTerm, selectedObra, selectedStatus]);

  // estatísticas
  const stats = useMemo(() => {
    const total = tarefasFiltradas.length;
    const pendentes = tarefasFiltradas.filter(t => t.status === 'PENDENTE').length;
    const emAndamento = tarefasFiltradas.filter(t => t.status === 'EM_ANDAMENTO').length;
    const concluidas = tarefasFiltradas.filter(t => t.status === 'CONCLUIDA').length;
    const atrasadas = tarefasFiltradas.filter(t => {
      if (t.status === 'CONCLUIDA') return false;
      const dataFim = new Date(t.dataFim);
      return dataFim < new Date();
    }).length;

    return { total, pendentes, emAndamento, concluidas, atrasadas };
  }, [tarefasFiltradas]);

  // navegação de mês
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthName = currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <CalendarDays className="w-7 h-7 text-primary" />
              Agenda de Atividades
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Gerencie e acompanhe as atividades de todas as obras
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
              disabled={isLoading}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("calendar")}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  viewMode === "calendar"
                    ? "bg-white text-primary shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Calendário
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-primary shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Lista
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">Total</p>
                <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
              </div>
              <CalendarDays className="w-8 h-8 text-blue-600 opacity-80" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4 border border-yellow-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-700">Pendentes</p>
                <p className="text-2xl font-bold text-yellow-900">{stats.pendentes}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600 opacity-80" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700">Em Andamento</p>
                <p className="text-2xl font-bold text-purple-900">{stats.emAndamento}</p>
              </div>
              <RefreshCw className="w-8 h-8 text-purple-600 opacity-80" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">Concluídas</p>
                <p className="text-2xl font-bold text-green-900">{stats.concluidas}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600 opacity-80" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-700">Atrasadas</p>
                <p className="text-2xl font-bold text-red-900">{stats.atrasadas}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600 opacity-80" />
            </div>
          </div>
        </div>
      </div>

      {/* Filtros e Navegação */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Busca */}
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar atividade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Filtro por Obra */}
          <select
            value={selectedObra || ""}
            onChange={(e) => setSelectedObra(e.target.value ? Number(e.target.value) : null)}
            className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Todas as Obras</option>
            {obras.map((obra) => (
              <option key={obra.id} value={obra.id}>
                {obra.nome}
              </option>
            ))}
          </select>

          {/* Filtro por Status */}
          <select
            value={selectedStatus || ""}
            onChange={(e) => setSelectedStatus(e.target.value || null)}
            className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Todos os Status</option>
            <option value="PENDENTE">Pendente</option>
            <option value="EM_ANDAMENTO">Em Andamento</option>
            <option value="CONCLUIDA">Concluída</option>
            <option value="CANCELADA">Cancelada</option>
          </select>

          {/* Navegação de Mês (apenas para view de calendário) */}
          {viewMode === "calendar" && (
            <div className="flex items-center gap-2 ml-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={goToToday}
                className="text-sm"
              >
                Hoje
              </Button>
              <div className="flex items-center gap-1 bg-gray-50 rounded-lg border border-gray-300 p-1">
                <button
                  onClick={goToPreviousMonth}
                  className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>
                <span className="px-4 text-sm font-medium text-gray-700 capitalize min-w-[180px] text-center">
                  {monthName}
                </span>
                <button
                  onClick={goToNextMonth}
                  className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-sm text-gray-600">Carregando agenda...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full bg-gray-50">
            <div className="text-center max-w-md px-6">
              <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Erro ao carregar dados</h2>
              <p className="text-sm text-gray-600 mb-6">{error}</p>
              <div className="flex gap-3 justify-center">
                {isAuthError ? (
                  <Button 
                    onClick={() => router.push('/auth/employee/login')}
                    className="gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    Ir para Login
                  </Button>
                ) : (
                  <Button onClick={fetchData}>Tentar novamente</Button>
                )}
              </div>
            </div>
          </div>
        ) : viewMode === "calendar" ? (
          <CalendarView 
            tarefas={tarefasFiltradas} 
            currentDate={currentDate}
            obras={obras}
          />
        ) : (
          <TaskList 
            tarefas={tarefasFiltradas}
            obras={obras}
            onRefresh={fetchData}
          />
        )}
      </div>
    </div>
  );
}
