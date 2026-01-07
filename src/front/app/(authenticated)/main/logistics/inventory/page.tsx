"use client";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/skeleton";
import { toast } from "sonner";
import { Package, Search, Download, AlertTriangle, TrendingDown, ArrowRightLeft, Settings, Plus, X } from "lucide-react";
import { 
  exportarRelatorioInventario,
  criarItem
} from "@/app/lib/api/logistica";
import { 
  useListar2,
  useBaixoEstoque,
  useAjustar,
  useTransferir
} from "@/app/lib/api/generated/logística-inventário/logística-inventário";
import type { Item } from "@/app/lib/api/model";
import { formatError } from "@/app/lib/axios";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";

export default function InventoryPage(){
  const [filtro, setFiltro] = useState("");
  const [queryNome, setQueryNome] = useState<string>("");
  const [exporting, setExporting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    nome: "",
    descricao: "",
    unidade: "",
    quantidadeEstoque: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const listarQuery = useListar2(
    queryNome ? { nome: queryNome } : undefined,
    {
      query: {
        enabled: true,
        staleTime: 30_000,
      },
    }
  );

  const baixoEstoqueQuery = useBaixoEstoque({
    query: {
      enabled: true,
      staleTime: 30_000,
    },
  });

  const ajustarMutation = useAjustar({
    mutation: {
      onSuccess: () => {
        toast.success("Estoque ajustado!");
        listarQuery.refetch();
        baixoEstoqueQuery.refetch();
      },
      onError: (e: any) => toast.error(formatError(e, "Erro ao ajustar estoque")),
    },
  });

  const transferirMutation = useTransferir({
    mutation: {
      onSuccess: () => {
        toast.success("Material transferido!");
        listarQuery.refetch();
        baixoEstoqueQuery.refetch();
      },
      onError: (e: any) => toast.error(formatError(e, "Erro ao transferir material")),
    },
  });

  const itens = (listarQuery.data ?? []) as Item[];
  const itensBaixo = (baixoEstoqueQuery.data ?? []) as Item[];
  const loading = listarQuery.isLoading || listarQuery.isFetching;
  const loadingBaixo = baixoEstoqueQuery.isLoading || baixoEstoqueQuery.isFetching;

  const handleExport = async () => {
    try {
      setExporting(true);
      const blob = await exportarRelatorioInventario();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inventario-${new Date().toISOString().slice(0,10)}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success("Relatório exportado com sucesso!");
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao exportar relatório"));
    } finally {
      setExporting(false);
    }
  };

  const handleFiltrar = () => {
    setQueryNome(filtro.trim());
    listarQuery.refetch();
  };

  const handleAjustar = (itemId: number) => {
    ajustarMutation.mutate({ data: { itemId, quantidade: 10, observacoes: "Ajuste manual" } });
  };

  const handleTransferir = (itemId: number) => {
    transferirMutation.mutate({ data: { itemId, quantidade: 5, obraDestinoId: 1, observacoes: "Transferência" } });
  };

  const handleAddItem = async () => {
    if (!newItem.nome.trim()) {
      toast.error("Nome do item é obrigatório");
      return;
    }
    if (!newItem.unidade.trim()) {
      toast.error("Unidade de medida é obrigatória");
      return;
    }
    
    try {
      setIsSubmitting(true);
      await criarItem(newItem);
      toast.success("Item adicionado com sucesso!");
      setShowAddModal(false);
      setNewItem({
        nome: "",
        descricao: "",
        unidade: "",
        quantidadeEstoque: 0
      });
      listarQuery.refetch();
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao adicionar item"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Package className="h-8 w-8 text-blue-600" />
              Inventário de Materiais
            </h1>
            <p className="text-sm text-slate-600 mt-1">Gerencie o estoque de materiais e equipamentos</p>
          </div>
          <div className="flex gap-3 flex-wrap justify-end">
            <Button 
              onClick={() => setShowAddModal(true)}
              className="bg-green-600 hover:bg-green-700 shadow-md flex-shrink-0 w-fit"
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Item
            </Button>
            <Button 
              onClick={handleExport}
              disabled={exporting}
              className="bg-blue-600 hover:bg-blue-700 shadow-md flex-shrink-0 w-fit"
            >
              <Download className="h-4 w-4 mr-2" />
              {exporting ? "Exportando..." : "Exportar Relatório"}
            </Button>
          </div>
        </div>

        {/* Alertas estoque baixo */}
        {itensBaixo.length > 0 && (
          <div className="bg-amber-50 border-l-4 border-amber-500 rounded-lg p-6 shadow-md">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-base font-semibold text-amber-900 mb-2 flex items-center gap-2">
                  <TrendingDown className="h-5 w-5" />
                  Atenção: {itensBaixo.length} {itensBaixo.length === 1 ? 'item com' : 'itens com'} estoque baixo
                </h3>
                {loadingBaixo ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
                    {itensBaixo.map(item => (
                      <div key={item.id} className="bg-white/60 rounded-md p-3 border border-amber-200">
                        <p className="text-sm font-medium text-slate-900">{item.nome}</p>
                        <p className="text-xs text-slate-600 mt-1">
                          Estoque atual: <span className="font-semibold text-amber-700">{item.quantidadeEstoque} {item.unidade}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Filtros e ações */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">
                Buscar Item
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  name="filtro" 
                  placeholder="Buscar por nome ou código do item..." 
                  value={filtro}
                  onChange={(e) => setFiltro(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFiltrar()}
                  className="w-full h-11 pl-10 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <Button 
              type="button" 
              onClick={handleFiltrar} 
              disabled={loading} 
              className="h-11 px-6 bg-blue-600 hover:bg-blue-700 whitespace-nowrap flex-shrink-0 w-fit"
            >
              <Search className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{loading ? "Buscando..." : "Buscar"}</span>
            </Button>
          </div>
        </div>

        {/* Tabela inventário */}
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">Código</th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">Item</th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">Estoque</th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">Descrição</th>
                  <th className="py-4 px-6 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-6">
                      <div className="space-y-3">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                      </div>
                    </td>
                  </tr>
                ) : itens.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <Package className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">Nenhum item encontrado</p>
                      <p className="text-sm text-slate-400 mt-1">Tente ajustar os filtros de busca</p>
                    </td>
                  </tr>
                ) : (
                  itens.map((item, idx) => (
                    <tr key={item.id ?? `item-${idx}`} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 text-blue-700 font-semibold text-sm">
                          #{item.id ?? "-"}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <Package className="h-5 w-5 text-slate-400" />
                          <span className="font-medium text-slate-900">{item.nome}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-slate-900">
                            {item.quantidadeEstoque}
                          </span>
                          <span className="text-sm text-slate-500">{item.unidade}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-slate-600">{item.descricao || "Não especificado"}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2 justify-center">
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleAjustar(item.id!)}
                            disabled={!item.id || ajustarMutation.isPending}
                            className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200"
                          >
                            <Settings className="h-4 w-4 mr-1" />
                            Ajustar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleTransferir(item.id!)}
                            disabled={!item.id || transferirMutation.isPending}
                            className="hover:bg-green-50 hover:text-green-700 hover:border-green-200"
                          >
                            <ArrowRightLeft className="h-4 w-4 mr-1" />
                            Transferir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Adicionar Item */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="sm:max-w-[550px] p-0">
          <DialogHeader className="px-6 py-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Package className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1">
                <DialogTitle className="text-xl font-bold text-slate-900">
                  Adicionar Novo Item
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-slate-600">
                  Preencha os dados do novo item para adicionar ao inventário
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          
          <div className="px-6 py-4 space-y-5">
            <div>
              <label htmlFor="item-nome" className="text-sm font-medium mb-2 block text-slate-700">
                Nome do Item <span className="text-red-500">*</span>
              </label>
              <Input
                name="item-nome"
                id="item-nome"
                placeholder="Ex: Painel Solar 550W"
                value={newItem.nome}
                onChange={(value: any) => setNewItem({ ...newItem, nome: value })}
                className="h-11"
              />
            </div>

            <div>
              <label htmlFor="item-descricao" className="text-sm font-medium mb-2 block text-slate-700">
                Descrição
              </label>
              <textarea
                name="item-descricao"
                id="item-descricao"
                placeholder="Descrição detalhada do item..."
                value={newItem.descricao}
                onChange={(e) => setNewItem({ ...newItem, descricao: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none min-h-[90px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="item-unidade" className="text-sm font-medium mb-2 block text-slate-700">
                  Unidade <span className="text-red-500">*</span>
                </label>
                <Input
                  name="item-unidade"
                  id="item-unidade"
                  placeholder="Ex: un, m, kg"
                  value={newItem.unidade}
                  onChange={(value: any) => setNewItem({ ...newItem, unidade: value })}
                  className="h-11"
                />
              </div>

              <div>
                <label htmlFor="item-estoque" className="text-sm font-medium mb-2 block text-slate-700">
                  Estoque Inicial
                </label>
                <Input
                  name="item-estoque"
                  id="item-estoque"
                  type="number"
                  placeholder="0"
                  value={Number.isNaN(newItem.quantidadeEstoque) ? "" : newItem.quantidadeEstoque}
                  onChange={(value: any) =>
                    setNewItem({
                      ...newItem,
                      quantidadeEstoque:
                        value === "" ? 0 : parseFloat(value),
                    })
                  }
                  className="h-11"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end px-6 py-4 bg-slate-50 border-t border-slate-200 rounded-b-lg">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAddModal(false)}
              disabled={isSubmitting}
              className="hover:bg-slate-200"
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleAddItem}
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              {isSubmitting ? "Adicionando..." : "Adicionar Item"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}