"use client";

import { useMemo } from "react";
import { CalendarDays } from "lucide-react";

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
}

interface Obra {
  id: number;
  nome: string;
  statusObra: string;
}

interface CalendarViewProps {
  tarefas: Tarefa[];
  currentDate: Date;
  obras: Obra[];
}

interface DayInfo {
  date: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  tasks: Tarefa[];
}

export function CalendarView({ tarefas, currentDate, obras }: CalendarViewProps) {
  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // primeiro dia do mês
    const firstDay = new Date(year, month, 1);
    // último dia do mês
    const lastDay = new Date(year, month + 1, 0);

    // dia da semana do primeiro dia
    const firstDayOfWeek = firstDay.getDay();
    
    const days: DayInfo[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // dias do mês anterior para preencher
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayDate = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({
        date: prevMonthLastDay - i,
        isCurrentMonth: false,
        isToday: false,
        tasks: getTarefasForDay(dayDate, tarefas),
      });
    }
    
    // dias do mês atual
    for (let date = 1; date <= lastDay.getDate(); date++) {
      const dayDate = new Date(year, month, date);
      dayDate.setHours(0, 0, 0, 0);
      
      days.push({
        date,
        isCurrentMonth: true,
        isToday: dayDate.getTime() === today.getTime(),
        tasks: getTarefasForDay(dayDate, tarefas),
      });
    }
    
    // dias do próximo mês para completar a grade
    const remainingDays = 42 - days.length; // 6 semanas * 7 dias
    for (let date = 1; date <= remainingDays; date++) {
      const dayDate = new Date(year, month + 1, date);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        tasks: getTarefasForDay(dayDate, tarefas),
      });
    }
    
    return days;
  }, [currentDate, tarefas]);

  return (
    <div className="h-full bg-white p-6 overflow-auto">
      <div className="grid grid-cols-7 gap-px bg-gray-200 border border-gray-200 rounded-lg overflow-hidden">
        {/* Header dos dias da semana */}
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
          <div
            key={day}
            className="bg-gray-100 px-4 py-3 text-center text-sm font-semibold text-gray-700"
          >
            {day}
          </div>
        ))}
        
        {/* Dias do calendário */}
        {daysInMonth.map((day, index) => (
          <div
            key={index}
            className={`bg-white min-h-[120px] p-2 ${
              !day.isCurrentMonth ? 'opacity-40' : ''
            }`}
          >
            <div className="flex flex-col h-full">
              {/* Número do dia */}
              <div
                className={`text-sm font-medium mb-2 flex items-center justify-center w-8 h-8 rounded-full ${
                  day.isToday
                    ? 'bg-primary text-white'
                    : day.isCurrentMonth
                    ? 'text-gray-900'
                    : 'text-gray-400'
                }`}
              >
                {day.date}
              </div>
              
              {/* Tarefas do dia */}
              <div className="flex-1 space-y-1 overflow-y-auto">
                {day.tasks.slice(0, 3).map((task) => {
                  const statusColor = getStatusColor(task.status);
                  return (
                    <div
                      key={task.id}
                      className={`text-xs px-2 py-1 rounded ${statusColor} truncate cursor-pointer hover:opacity-80 transition-opacity`}
                      title={`${task.nome} - ${task.obra?.nome || 'Sem obra'}`}
                    >
                      <div className="font-medium truncate">{task.nome}</div>
                      {task.obra && (
                        <div className="text-[10px] opacity-80 truncate">
                          {task.obra.nome}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {day.tasks.length > 3 && (
                  <div className="text-xs text-gray-500 font-medium pl-2">
                    +{day.tasks.length - 3} mais
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Legenda */}
      <div className="mt-6 flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-100 border border-yellow-300"></div>
          <span className="text-gray-700">Pendente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-100 border border-blue-300"></div>
          <span className="text-gray-700">Em Andamento</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-100 border border-green-300"></div>
          <span className="text-gray-700">Concluída</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-100 border border-red-300"></div>
          <span className="text-gray-700">Atrasada</span>
        </div>
      </div>
    </div>
  );
}

// função auxiliar para obter tarefas de um dia específico
function getTarefasForDay(date: Date, tarefas: Tarefa[]): Tarefa[] {
  return tarefas.filter((tarefa) => {
    const inicio = new Date(tarefa.dataInicio);
    const fim = new Date(tarefa.dataFim);
    
    inicio.setHours(0, 0, 0, 0);
    fim.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    
    return date >= inicio && date <= fim;
  });
}

// função auxiliar para obter cor do status
function getStatusColor(status: string): string {
  switch (status) {
    case 'PENDENTE':
      return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
    case 'EM_ANDAMENTO':
      return 'bg-blue-100 text-blue-800 border border-blue-300';
    case 'CONCLUIDA':
      return 'bg-green-100 text-green-800 border border-green-300';
    case 'CANCELADA':
      return 'bg-gray-100 text-gray-800 border border-gray-300';
    default:
      return 'bg-gray-100 text-gray-800 border border-gray-300';
  }
}
