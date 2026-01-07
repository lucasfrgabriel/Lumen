"use client";

import { useParams, useRouter } from "next/navigation";
import { useFindById4 as useFindObraById } from "@/app/lib/api/generated/obra-controller/obra-controller";
import { useFindByObraId } from "@/app/lib/api/generated/tarefa-controller/tarefa-controller";
import { Button } from "@/app/components/ui/button";
import { ArrowLeft, Calendar, BarChart3, Settings, Loader2 } from "lucide-react";
import { useMemo, useState, Suspense } from "react";
import { ViewMode } from 'gantt-task-react';
import dynamic from 'next/dynamic';
import type { Obra } from "@/app/lib/api/model";

const GanttChart = dynamic(() => import('@/app/components/ui/gantt-chart'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-2 text-gray-600">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Carregando gráfico de Gantt...</span>
      </div>
    </div>
  ),
});

export default function GanttPage() {
  const params = useParams();
  const router = useRouter();
  const obraId = useMemo(() => Number(params?.id), [params]);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Day);


  const { data: obraData, isLoading: isLoadingObra } = useFindObraById(obraId, {
    query: { enabled: !!obraId },
  });

  const obra = obraData as unknown as Obra | undefined;

  const { data: tarefas, isLoading: isLoadingTarefas } = useFindByObraId(obraId, {
    query: { enabled: !!obraId },
  });
  

  const isLoading = isLoadingObra || isLoadingTarefas;

  const viewModeOptions = [
    { value: ViewMode.Day, label: 'Diário', icon: Calendar },
    { value: ViewMode.Week, label: 'Semanal', icon: Calendar },
    { value: ViewMode.Month, label: 'Mensal', icon: Calendar },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-gradient-to-br from-gray-50 to-gray-100/50">
      {/* Header com breadcrumb aprimorado - seguindo padrão das outras páginas */}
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
              <h1 className="text-xl font-bold text-gray-900 truncate flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                {obra.nome} - Cronograma
              </h1>
              <p className="text-sm text-gray-500 truncate">Visualização em Gráfico de Gantt</p>
            </div>
          )}
          {/* Controles de visualização */}
          <div className="flex items-center gap-2">
            {viewModeOptions.map((option) => (
              <Button
                key={option.value}
                variant={viewMode === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode(option.value)}
                className="text-xs gap-1"
              >
                <option.icon className="w-3 h-3" />
                <span className="hidden sm:inline">{option.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6">
        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-64 gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
            <p className="text-sm text-gray-500 font-medium">Carregando cronograma...</p>
          </div>
        ) : (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Card principal do Gantt */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    Cronograma de Tarefas
                  </h2>
                  <div className="text-sm text-gray-500">
                    {tarefas?.length || 0} tarefa(s)
                  </div>
                </div>
              </div>

              <div className="p-6">
                {/* Container with horizontal scroll for mobile */}
                <div className="overflow-x-auto">
                  <div className="min-w-[800px]">
                    <Suspense
                      fallback={
                        <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Preparando gráfico...</span>
                          </div>
                        </div>
                      }
                    >
                      <GanttChart tarefas={tarefas || []} viewMode={viewMode} />
                    </Suspense>
                  </div>
                </div>

                {/* Legend */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Legenda de Progresso</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-2 bg-gray-300 rounded"></div>
                      <span className="text-gray-600">Não iniciado (0%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-2 bg-yellow-500 rounded"></div>
                      <span className="text-gray-600">Em andamento (&lt;50%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-2 bg-blue-500 rounded"></div>
                      <span className="text-gray-600">Quase concluído (&lt;100%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-2 bg-green-500 rounded"></div>
                      <span className="text-gray-600">Concluído (100%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}