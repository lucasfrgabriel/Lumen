"use client";

import { Search, SlidersHorizontal, UserPlus, Users as UsersIcon, RefreshCw, Eye, Pencil, XCircle } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import Image from "next/image";
import { useFindAll5 } from "@/app/lib/api/generated/obra-controller/obra-controller";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogMain, DialogTitle } from "@/app/components/ui/dialog";
import { formatLocalDate } from "@/app/lib/dateUtils";
import { PermissionGuard } from "@/app/components/auth/PermissionGuard";

export function ObrasContent() {
  return (
    <PermissionGuard requiredPermission="/main/projects">
      <ObrasContentInner />
    </PermissionGuard>
  );
}

function ObrasContentInner() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [obraSelecionada, setObraSelecionada] = useState<any | null>(null);
  const router = useRouter();
  
  // buscar obras da API
  const { data: obrasData = [], isLoading, error, refetch } = useFindAll5(
    { nome: "" },
    {
      query: {
        enabled: true, // sempre fazer requisicao
        refetchInterval: 5000,
        refetchOnWindowFocus: true,
        staleTime: 0, 
      },
    }
  );

  const obras = Array.isArray(obrasData) ? obrasData : [];

  const obrasFiltradas = obras.filter((obra) =>
    obra.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalObras = obras.length;

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="px-8 py-6 bg-white border-b border-gray-200">
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-5 h-5 text-gray-500" />
          <span className="text-2xl font-semibold text-gray-900">
            {isLoading ? "..." : totalObras}
          </span>
          <span className="text-sm text-gray-500">
            {totalObras === 1 ? "Obra" : "Obras"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar obra..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-gray-400"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              className="gap-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
              onClick={() => refetch()}
            >
              <RefreshCw className="w-4 h-4" />
              Atualizar
            </Button>
            <Button 
              variant="outline" 
              className="gap-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtros
            </Button>
            <Button 
              className="gap-2 bg-primary hover:bg-primary/90 text-white rounded-lg px-4"
              onClick={() => router.push("/main/projects/register")}
            >
              <UserPlus className="w-4 h-4" />
              Cadastrar Obra
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-background overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-sm text-muted-foreground">Carregando obras...</p>
            </div>
          </div>
        ) : totalObras === 0 ? (  
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md px-4">
              <Image
                src="/mocks/EmptyState.png"
                alt="Nenhuma obra cadastrada"
                width={285}
                height={177}
                className="mx-auto mb-6 opacity-100"
              />
            </div>
          </div>
        ) : obrasFiltradas.length === 0 ? (
            <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md px-4">
              <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-60" />
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Nenhum resultado encontrado
              </h2>
              <p className="text-sm text-muted-foreground">
                Tente buscar por outro termo
              </p>
            </div>
          </div>
        ) : (
          // Tabela de Obras
          <div className="px-8 py-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Header da Tabela */}
              <div className="bg-gray-50 border-b border-gray-200">
                <div className="grid grid-cols-12 gap-4 px-6 py-4 text-sm font-medium text-gray-700">
                  <div className="col-span-1 flex items-center">
                    <input type="checkbox" className="rounded border-gray-300" />
                  </div>
                  <div className="col-span-3">Obra</div>
                  <div className="col-span-2">Responsável</div>
                  <div className="col-span-2">Status</div>
                  <div className="col-span-2">Data de Início</div>
                  <div className="col-span-2">Contato</div>
                </div>
              </div>

              {/* Corpo da Tabela */}
              <div className="divide-y divide-gray-200">
                {obrasFiltradas.map((obra, index) => (
                  <div key={obra.id} className="grid grid-cols-12 gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                    {/* Checkbox */}
                    <div className="col-span-1 flex items-center">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </div>

                    {/* Obra */}
                    <div className="col-span-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
                        {obra.nome?.charAt(0)?.toUpperCase() || 'O'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-gray-900 truncate">
                          {obra.id}_2025 - {obra.nome}
                        </div>
                      </div>
                    </div>

                    {/* Responsável */}
                    <div className="col-span-2 flex items-center text-gray-600">
                      <span className="truncate">{obra.cliente?.nome || 'Fulano da Silva...'}</span>
                    </div>

                    {/* Status */}
                    <div className="col-span-2 flex items-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        obra.statusObra === 'EM_PLANEJAMENTO' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {obra.statusObra === 'EM_PLANEJAMENTO' ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>

                    {/* Data de Início */}
                    <div className="col-span-2 flex items-center text-gray-600">
                      {obra.createdAt ? formatLocalDate(obra.createdAt) : '13/01/2025'}
                    </div>

                    {/* Contato */}
                    <div className="col-span-2 flex items-center justify-between">
                      <span className="text-gray-600 truncate">
                        {obra.cliente?.contatoTelefone || '(31) 99999-9999'}
                      </span>
                      <button
                        className="text-gray-400 hover:text-gray-600 ml-2 flex-shrink-0"
                        onClick={() => {
                          setObraSelecionada(obra);
                          setIsPreviewOpen(true);
                        }}
                        aria-label="Abrir ações da obra"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Modal de pré-visualização da obra */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-xl p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle>Pré-visualização da obra</DialogTitle>
          </DialogHeader>
          <DialogMain className="p-0">
            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => {
                  if (!obraSelecionada?.id) return;
                  setIsPreviewOpen(false);
                  router.push(`/main/projects/${obraSelecionada.id}`);
                }}
              >
                <Eye className="w-4 h-4" /> Ver obra
              </Button>
              <Button 
                variant="outline" 
                className="justify-start gap-2" 
                onClick={() => {
                  if (!obraSelecionada?.id) return;
                  setIsPreviewOpen(false);
                  router.push(`/main/projects/register?edit=${obraSelecionada.id}`);
                }}
              >
                <Pencil className="w-4 h-4" /> Editar obra
              </Button>
              {obraSelecionada?.statusObra === 'EM_PLANEJAMENTO' ? (
                <Button 
                  variant="destructive" 
                  className="justify-start gap-2"
                  onClick={() => {
                    if (!obraSelecionada?.id) return;
                    setIsPreviewOpen(false);
                  }}
                >
                  <XCircle className="w-4 h-4" /> Inativar
                </Button>
              ) : (
                <Button 
                  variant="default" 
                  className="justify-start gap-2"
                  onClick={() => {
                    if (!obraSelecionada?.id) return;
                    setIsPreviewOpen(false);
                  }}
                >
                  <RefreshCw className="w-4 h-4" /> Ativar
                </Button>
              )}
            </div>
          </DialogMain>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Users({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );
}
