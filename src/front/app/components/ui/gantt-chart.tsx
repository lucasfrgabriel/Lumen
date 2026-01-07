"use client";

import React, { useMemo } from 'react';
import { Gantt, Task, ViewMode } from 'gantt-task-react';
import 'gantt-task-react/dist/index.css';
import { TarefaResponse } from '@/app/lib/api/model';
import { parseLocalDate } from '@/app/lib/dateUtils';

interface GanttChartProps {
  tarefas: TarefaResponse[];
  viewMode?: ViewMode;
}

export default function GanttChart({ tarefas, viewMode = ViewMode.Day }: GanttChartProps) {
  const getProgressColor = (progress: number): string => {
    if (progress === 0) return '#e5e7eb'; // Gray for not started
    if (progress < 50) return '#f59e0b'; // Yellow for in progress
    if (progress < 100) return '#3b82f6'; // Blue for almost done
    return '#10b981'; // Green for completed
  };

  const tasks = useMemo(() => {
    if (!tarefas || tarefas.length === 0) return [];
    
    return tarefas.map((tarefa, index): Task => {
      const startDate = tarefa.dataInicio ? parseLocalDate(tarefa.dataInicio) || new Date() : new Date();
      const endDate = tarefa.dataFim ? parseLocalDate(tarefa.dataFim) || new Date(Date.now() + 24 * 60 * 60 * 1000) : new Date(Date.now() + 24 * 60 * 60 * 1000); // Tomorrow if no end date
      
      const finalEndDate = endDate > startDate ? endDate : new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
      
      return {
        start: startDate,
        end: finalEndDate,
        name: tarefa.nome || `Tarefa ${tarefa.id}`,
        id: tarefa.id?.toString() || `task-${index}`,
        type: 'task',
        progress: tarefa.progresso || 0,
        isDisabled: true,
        styles: {
          progressColor: getProgressColor(tarefa.progresso || 0),
          progressSelectedColor: getProgressColor(tarefa.progresso || 0),
        },
      };
    });
  }, [tarefas]);

  if (!tasks.length) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="text-center">
          <p className="text-gray-600">Nenhuma tarefa encontrada para esta obra</p>
        </div>
      </div>
    );
  }

  return (
    <div className="gantt-container">
      <Gantt 
        tasks={tasks} 
        viewMode={viewMode}
        locale="pt-BR"
        listCellWidth=""
        columnWidth={60}
        ganttHeight={400}
        barBackgroundColor="#e5e7eb"
        barBackgroundSelectedColor="#d1d5db"
        arrowColor="#6b7280"
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="14"
        todayColor="rgba(239, 68, 68, 0.2)"
        TooltipContent={({ task }) => (
          <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-w-sm">
            <h4 className="font-semibold text-gray-900 mb-1">{task.name}</h4>
            <p className="text-sm text-gray-600 mb-1">
              Início: {task.start.toLocaleDateString('pt-BR')}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              Fim: {task.end.toLocaleDateString('pt-BR')}
            </p>
            <p className="text-sm text-gray-600">
              Progresso: {task.progress}%
            </p>
          </div>
        )}
      />
    </div>
  );
}