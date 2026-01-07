"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import {
  useListarLancamentos,
  useListarCategorias,
  useCriarLancamento,
  useGetOrcamentoPorObra,
} from "@/app/lib/api/generated/financeiro-controller/financeiro-controller";
import { Input } from "@/app/components/ui/input";
import { Select, SelectItem } from "@/app/components/ui/select/index";
import { Button } from "@/app/components/ui/button";
import {
  Receipt,
  Plus,
  Calendar,
  FileText,
  AlertCircle,
  DollarSign,
  CheckCircle2,
  Tag,
  Pencil,
  Trash2,
  X
} from "lucide-react";
import { Skeleton } from "@/app/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogMain,
  DialogFooter,
  DialogTitle,
  DialogDescription
} from "@/app/components/ui/dialog";
import { customInstance } from "@/app/lib/axios";
import { toast } from "sonner";
import { PermissionGuard } from "@/app/components/auth/PermissionGuard";

type LancamentoItemForm = {
  categoriaCustoId: string;
  descricao: string;
  valor: number | undefined;
  anexoComprovanteUrl?: string;
};

type LancamentoEdit = {
  id: number;
  categoriaCustoId: number;
  descricao: string;
  valor: number;
  anexoComprovanteUrl?: string;
};

export default function FinanceLancamentosPage() {
  return (
    <PermissionGuard requiredPermission="/main/finance">
      <FinanceLancamentosContent />
    </PermissionGuard>
  );
}

function FinanceLancamentosContent() {
  const searchParams = useSearchParams();
  const obraIdParam = searchParams.get("obraId");
  const obraId = obraIdParam ? Number(obraIdParam) : undefined;

  const [editingLancamento, setEditingLancamento] = useState<LancamentoEdit | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deletingLancamentoId, setDeletingLancamentoId] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data, isLoading, error, refetch } = useListarLancamentos(
    { obraId: obraId ?? 0 },
    { query: { enabled: !!obraId } },
    undefined
  );

  const { data: categorias } = useListarCategorias();
  const { data: orcamento } = useGetOrcamentoPorObra(obraId ?? 0, { query: { enabled: !!obraId } });

  const methods = useForm<{ itens: LancamentoItemForm[] }>({
    defaultValues: {
      itens: [
        { categoriaCustoId: "", descricao: "", valor: undefined, anexoComprovanteUrl: "" },
      ],
    },
  });
  const { fields, append, remove } = useFieldArray({ control: methods.control, name: "itens" });

  const { mutateAsync: criarLancamento, isPending } = useCriarLancamento();

  const editMethods = useForm<{
    categoriaCustoId: string;
    descricao: string;
    valor: number | undefined;
    anexoComprovanteUrl?: string;
  }>();

  const handleEdit = (lancamento: any) => {
    setEditingLancamento({
      id: lancamento.id,
      categoriaCustoId: lancamento.categoriaCustoId,
      descricao: lancamento.descricao,
      valor: lancamento.valor,
      anexoComprovanteUrl: lancamento.anexoComprovanteUrl,
    });
    editMethods.reset({
      categoriaCustoId: String(lancamento.categoriaCustoId),
      descricao: lancamento.descricao,
      valor: lancamento.valor,
      anexoComprovanteUrl: lancamento.anexoComprovanteUrl || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = editMethods.handleSubmit(async (values) => {
    if (!editingLancamento || !obraId) return;

    // Validação de Orçamento
    if (!orcamento || !orcamento.id) {
      toast.error("O orçamento da obra não está definido. Você deve criar o orçamento antes de lançar custos.");
      return;
    }

    const categoriasOrcamento = new Set(orcamento.itens?.map((i) => i.categoriaCustoId) || []);
    if (!categoriasOrcamento.has(Number(values.categoriaCustoId))) {
      toast.error("A categoria de custo selecionada não consta no orçamento. Você deve adicionar este item ao orçamento antes de lançar o custo.");
      return;
    }

    setIsSavingEdit(true);
    try {
      await customInstance({
        url: `/api/financeiro/lancamentos/${editingLancamento.id}`,
        method: "PUT",
        data: {
          obraId,
          categoriaCustoId: Number(values.categoriaCustoId),
          descricao: values.descricao,
          valor: Number(values.valor),
          anexoComprovanteUrl: values.anexoComprovanteUrl || undefined,
        },
      });

      setIsEditDialogOpen(false);
      setEditingLancamento(null);
      editMethods.reset();
      refetch();
    } catch (err) {
      console.error("Erro ao atualizar lançamento:", err);
    } finally {
      setIsSavingEdit(false);
    }
  });

  const handleDeleteClick = (id: number) => {
    setDeletingLancamentoId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingLancamentoId) return;

    setIsDeleting(true);
    try {
      await customInstance({
        url: `/api/financeiro/lancamentos/${deletingLancamentoId}`,
        method: "DELETE",
      });
      setIsDeleteDialogOpen(false);
      setDeletingLancamentoId(null);
      refetch();
    } catch (err) {
      console.error("Erro ao deletar lançamento:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setDeletingLancamentoId(null);
  };

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!obraId) return;
    const validos = (values.itens || [])
      .filter((it) => it.categoriaCustoId && it.descricao && it.valor && it.valor > 0)
      .map((it) => ({
        obraId,
        categoriaCustoId: Number(it.categoriaCustoId),
        descricao: it.descricao,
        valor: Number(it.valor),
        anexoComprovanteUrl: it.anexoComprovanteUrl || undefined,
      }));
    if (validos.length === 0) return;

    // Validação de Orçamento
    if (!orcamento || !orcamento.id) {
      toast.error("O orçamento da obra não está definido. Você deve criar o orçamento antes de lançar custos.");
      return;
    }

    const categoriasOrcamento = new Set(orcamento.itens?.map((i) => i.categoriaCustoId) || []);
    const categoriasInvalidas = validos.filter((it) => !categoriasOrcamento.has(it.categoriaCustoId));

    if (categoriasInvalidas.length > 0) {
      toast.error("Uma ou mais categorias selecionadas não constam no orçamento. Você deve adicionar estes itens ao orçamento antes de lançar o custo.");
      return;
    }
    // cria os lançamentos sequencialmente para evitar conflitos no backend
    for (const payload of validos) {
      // eslint-disable-next-line no-await-in-loop
      await criarLancamento({ data: payload });
    }
    methods.reset({ itens: [{ categoriaCustoId: "", descricao: "", valor: undefined, anexoComprovanteUrl: "" }] });
    refetch();
  });

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Receipt className="h-8 w-8 text-primary" />
              Lançamentos de Custos
            </h1>
            <p className="text-sm text-slate-600 mt-1">Registre e acompanhe os custos realizados</p>
          </div>
        </div>

        {!obraId && (
          <div className="bg-slate-50 rounded-lg shadow-sm border border-slate-200 p-8 text-center">
            <AlertCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-600">Selecione uma obra para gerenciar os lançamentos de custos.</p>
          </div>
        )}

        {obraId && (
          <div className="space-y-6">
            {/* Formulário de Novo(s) Lançamento(s) */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-primary/5 to-primary/10 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" />
                  Novo(s) Lançamento(s)
                </h2>
                <p className="text-sm text-slate-600 mt-1">Adicione um ou mais custos realizados antes de lançar</p>
              </div>

              <form onSubmit={onSubmit} className="p-6">
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="relative bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <Select
                            name={`itens.${index}.categoriaCustoId`}
                            label="Categoria"
                            placeholder="Selecione uma categoria"
                            methods={methods}
                            required
                          >
                            {(categorias ?? []).map((c) => (
                              <SelectItem key={c.id} value={String(c.id)}>
                                {c.nome}
                              </SelectItem>
                            ))}
                          </Select>
                        </div>

                        <div className="lg:col-span-2">
                          <Input
                            name={`itens.${index}.descricao`}
                            label="Descrição"
                            placeholder="Informe a descrição do custo"
                            methods={methods}
                            required
                          />
                        </div>

                        <div>
                          <Input
                            name={`itens.${index}.valor`}
                            label="Valor"
                            placeholder="R$ 0,00"
                            isNumeric
                            decimalScale={2}
                            thousandSeparator="."
                            decimalSeparator=","
                            methods={methods}
                            required
                          />
                        </div>

                        <div className="lg:col-span-3">
                          <Input
                            name={`itens.${index}.anexoComprovanteUrl`}
                            label="Comprovante (URL)"
                            placeholder="https://exemplo.com/comprovante.pdf (opcional)"
                            methods={methods}
                          />
                        </div>

                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => remove(index)}
                          >
                            Remover
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => append({ categoriaCustoId: "", descricao: "", valor: undefined, anexoComprovanteUrl: "" })}
                      className="flex items-center justify-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Adicionar Item
                    </Button>

                    <Button
                      type="submit"
                      disabled={isPending || fields.length === 0}
                      isLoading={isPending}
                      className="sm:ml-auto flex items-center justify-center gap-2"
                    >
                      {isPending ? 'Lançando...' : 'Lançar Custos'}
                    </Button>
                  </div>
                </div>
              </form>
            </div>

            {/* Lista de Lançamentos */}
            {isLoading && (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            )}

            {!!error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900">Erro ao carregar lançamentos</h3>
                  <p className="text-sm text-red-700 mt-1">Não foi possível carregar os dados. Tente novamente.</p>
                </div>
              </div>
            )}
            {data && (
              <>
                {/* Resumo */}
                {data.items && data.items.length > 0 && (
                  <div className="bg-gradient-to-br from-primary to-primary/90 text-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/80 font-medium mb-1">Total de Lançamentos</p>
                        <p className="text-3xl sm:text-4xl font-bold">
                          {data.items.length}
                        </p>
                      </div>
                      <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
                        <Receipt className="h-8 w-8" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Tabela de Lançamentos */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Histórico de Lançamentos
                    </h2>
                  </div>

                  {data.items && data.items.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Data
                              </div>
                            </th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                Descrição
                              </div>
                            </th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                              <div className="flex items-center gap-2">
                                <Tag className="h-4 w-4" />
                                Categoria
                              </div>
                            </th>
                            <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                              <div className="flex items-center justify-end gap-2">
                                <DollarSign className="h-4 w-4" />
                                Valor
                              </div>
                            </th>
                            <th className="text-center px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                              Ações
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {(data.items ?? []).map((l) => (
                            <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className="bg-primary/10 rounded-full p-2">
                                    <Calendar className="h-4 w-4 text-primary" />
                                  </div>
                                  <span className="text-sm font-medium text-slate-900">
                                    {l.createdAt ? new Date(l.createdAt).toLocaleDateString("pt-BR", {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric'
                                    }) : "-"}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-sm text-slate-900 font-medium max-w-xs truncate">
                                  {l.descricao}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                  {l.categoriaCustoNome}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <span className="text-sm font-bold text-slate-900">
                                  {(l.valor ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => handleEdit(l)}
                                    className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600 hover:text-blue-700"
                                    title="Editar lançamento"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteClick(l.id!)}
                                    className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600 hover:text-red-700"
                                    title="Deletar lançamento"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <Receipt className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                      <p className="text-slate-600 mb-1 font-medium">Nenhum lançamento registrado</p>
                      <p className="text-sm text-slate-500">Use o formulário acima para registrar o primeiro lançamento.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Modal de Edição */}
        {isEditDialogOpen && editingLancamento && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900">Editar Lançamento</h2>
                <button
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingLancamento(null);
                    editMethods.reset();
                  }}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-slate-600" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Select
                      name="categoriaCustoId"
                      label="Categoria"
                      placeholder="Selecione uma categoria"
                      methods={editMethods}
                      required
                    >
                      {(categorias ?? []).map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.nome}
                        </SelectItem>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Input
                      name="valor"
                      label="Valor"
                      placeholder="R$ 0,00"
                      isNumeric
                      decimalScale={2}
                      thousandSeparator="."
                      decimalSeparator=","
                      methods={editMethods}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Input
                    name="descricao"
                    label="Descrição"
                    placeholder="Informe a descrição do custo"
                    methods={editMethods}
                    required
                  />
                </div>

                <div>
                  <Input
                    name="anexoComprovanteUrl"
                    label="Comprovante (URL)"
                    placeholder="https://exemplo.com/comprovante.pdf (opcional)"
                    methods={editMethods}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditDialogOpen(false);
                      setEditingLancamento(null);
                      editMethods.reset();
                    }}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSavingEdit}
                    isLoading={isSavingEdit}
                    className="flex-1"
                  >
                    {isSavingEdit ? 'Salvando...' : 'Salvar Alterações'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Confirmação de Exclusão */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertCircle className="h-5 w-5" />
                Confirmar Exclusão
              </DialogTitle>
            </DialogHeader>

            <DialogMain>
              <DialogDescription className="text-base">
                Tem certeza que deseja deletar este lançamento? Esta ação não pode ser desfeita.
              </DialogDescription>
            </DialogMain>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelDelete}
                disabled={isDeleting}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                isLoading={isDeleting}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isDeleting ? 'Deletando...' : 'Deletar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
