"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import {
  useGetOrcamentoPorObra,
  useListarCategorias,
  useCriarOuAtualizarOrcamento,
} from "@/app/lib/api/generated/financeiro-controller/financeiro-controller";
import { Select, SelectItem } from "@/app/components/ui/select/index";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import { useAuth } from "@/app/context/authContext";
import { Plus, Trash2, Save, DollarSign, AlertCircle, FileText, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/app/components/ui/skeleton";

type ItemForm = { categoriaCustoId: string; valorOrcado: number | undefined };

export default function FinanceOrcamentoPage() {
  const searchParams = useSearchParams();
  const obraIdParam = searchParams.get("obraId");
  const obraId = obraIdParam ? Number(obraIdParam) : undefined;
  const { user } = useAuth();

  const { data, isLoading, error, refetch } = useGetOrcamentoPorObra(
    obraId ?? 0,
    { query: { enabled: !!obraId } },
    undefined
  );

  const { data: categorias } = useListarCategorias();
  const { mutateAsync: salvarOrcamento, isPending } = useCriarOuAtualizarOrcamento();

  const methods = useForm<{ itens: ItemForm[] }>({
    defaultValues: {
      itens: [{ categoriaCustoId: "", valorOrcado: undefined }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control: methods.control, name: "itens" });

  useEffect(() => {
    if (!data) return;
    const itens = (data.itens ?? []).length
      ? (data.itens ?? []).map((i) => ({
        categoriaCustoId: String(i.categoriaCustoId ?? ""),
        valorOrcado: (i.valorOrcado ?? 0) as unknown as number,
      }))
      : [{ categoriaCustoId: "", valorOrcado: undefined }];
    methods.reset({ itens });
  }, [data, methods]);

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!obraId || !user?.id) return;
    const itensValidos = (values.itens || [])
      .filter((it) => it.categoriaCustoId && it.valorOrcado && it.valorOrcado > 0)
      .map((it) => ({
        categoriaCustoId: Number(it.categoriaCustoId),
        valorOrcado: Number(it.valorOrcado),
      }));
    if (!itensValidos.length) return;
    await salvarOrcamento({
      data: {
        obraId,
        responsavelId: user.id,
        itens: itensValidos,
      } as unknown as any,
    });
    // tenta recarregar o orçamento após salvar
    refetch();
  });

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="h-8 w-8 text-primary" />
              Orçamento da Obra
            </h1>
            <p className="text-sm text-slate-600 mt-1">Gerencie o orçamento detalhado do projeto</p>
          </div>
        </div>

        {!obraId && (
          <div className="bg-slate-50 rounded-lg shadow-sm border border-slate-200 p-8 text-center">
            <AlertCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-600">Selecione uma obra para visualizar e gerenciar o orçamento.</p>
          </div>
        )}

        {obraId && (
          <div className="space-y-6">
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            )}
            {!!error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900">Erro ao carregar orçamento</h3>
                  <p className="text-sm text-red-700 mt-1">Não foi possível carregar os dados. Tente novamente.</p>
                </div>
              </div>
            )}
            {data && (data.itens && data.itens.length > 0) && (
              <div className="space-y-4">
                {/* Card de Resumo */}
                <div className="bg-gradient-to-br from-primary to-primary/90 text-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-white/80 font-medium mb-1">Valor Total Orçado</p>
                      <p className="text-3xl sm:text-4xl font-bold">
                        {(data.valorTotalOrcado ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </p>
                    </div>
                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
                      <FileText className="h-8 w-8" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-white/90">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{data.itens?.length || 0} {(data.itens?.length || 0) === 1 ? 'categoria cadastrada' : 'categorias cadastradas'}</span>
                  </div>
                </div>

                {/* Tabela de Itens */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900">Detalhamento por Categoria</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Categoria
                          </th>
                          <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Valor Orçado
                          </th>
                          <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            % do Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {(data.itens ?? []).map((i, idx) => {
                          const percentual = data.valorTotalOrcado && data.valorTotalOrcado > 0
                            ? ((i.valorOrcado ?? 0) / data.valorTotalOrcado) * 100
                            : 0;
                          return (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4">
                                <span className="font-medium text-slate-900">{i.categoriaCustoNome}</span>
                              </td>
                              <td className="px-6 py-4 text-right font-semibold text-slate-900">
                                {(i.valorOrcado ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                  {percentual.toFixed(1)}%
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {!isLoading && !error && (!data || !data.itens || data.itens.length === 0) && (
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
                <FileText className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-600 mb-1 font-medium">Nenhum orçamento cadastrado</p>
                <p className="text-sm text-slate-500">Adicione itens ao orçamento usando o formulário abaixo.</p>
              </div>
            )}

            {/* Formulário de Cadastro/Atualização */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-900">Cadastrar/Atualizar Orçamento</h2>
                <p className="text-sm text-slate-600 mt-1">Adicione ou edite as categorias de custo do orçamento</p>
              </div>

              <form onSubmit={onSubmit} className="p-6 space-y-6">
                {/* Lista de Itens */}
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="relative bg-slate-50 rounded-lg p-4 border border-slate-200 hover:border-primary/30 transition-all"
                    >
                      <div className="flex items-start gap-4">
                        {/* Contador */}
                        <div className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </div>

                        {/* Campos */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                              Categoria
                            </label>
                            <Select
                              name={`itens.${index}.categoriaCustoId`}
                              label=""
                              placeholder="Selecione uma categoria"
                              methods={methods}
                            >
                              {(() => {
                                const allSelected = (methods.getValues("itens") || [])
                                  .map((it: any) => String(it?.categoriaCustoId || ""));
                                const currentSelected = String(methods.getValues(`itens.${index}.categoriaCustoId`) || "");
                                return (categorias ?? [])
                                  .filter((c) => !allSelected.includes(String(c.id)) || String(c.id) === currentSelected)
                                  .map((c) => (
                                    <SelectItem key={c.id} value={String(c.id)}>
                                      {c.nome}
                                    </SelectItem>
                                  ));
                              })()}
                            </Select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                              Valor Orçado
                            </label>
                            <Input
                              name={`itens.${index}.valorOrcado`}
                              label=""
                              placeholder="R$ 0,00"
                              isNumeric
                              decimalScale={2}
                              thousandSeparator="."
                              decimalSeparator=","
                              methods={methods}
                            />
                          </div>
                        </div>

                        {/* Botão Remover */}
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 transition-colors flex items-center justify-center"
                          title="Remover item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {fields.length === 0 && (
                    <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                      <FileText className="h-12 w-12 mx-auto mb-2 text-slate-400" />
                      <p className="font-medium">Nenhum item adicionado</p>
                      <p className="text-sm mt-1">Clique no botão abaixo para adicionar categorias ao orçamento</p>
                    </div>
                  )}
                </div>

                {/* Botões de Ação */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ categoriaCustoId: "", valorOrcado: undefined })}
                    className="flex items-center justify-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Adicionar Item
                  </Button>

                  <Button
                    type="submit"
                    disabled={isPending || fields.length === 0}
                    isLoading={isPending}
                    className="flex items-center justify-center gap-2 sm:ml-auto"
                  >
                    <Save className="h-4 w-4" />
                    {isPending ? 'Salvando...' : 'Salvar Orçamento'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
