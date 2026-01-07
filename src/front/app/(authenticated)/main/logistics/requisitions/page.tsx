"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/app/components/ui/select";
import { Skeleton } from "@/app/components/ui/skeleton";
import { toast } from "sonner";
import { useAuth } from "@/app/context/authContext";
import { useRouter } from "next/navigation";
import { ClipboardList, Plus, Trash2, ShoppingCart, Save, X } from "lucide-react";
import { useFindAll5 } from "@/app/lib/api/generated/obra-controller/obra-controller";
import {
  createRequisicao,
  getItens,
  type CreateRequisicaoDTO,
  type Item
} from "@/app/lib/api/logistica";
import { formatError } from "@/app/lib/axios";
import { useFindAll1 } from "@/app/lib/api/generated/usuario-controller/usuario-controller";
import { SearchableSelect } from "@/app/components/ui/searchable-select";

const schema = z.object({
  solicitanteId: z.coerce.number().positive("Selecione o solicitante"),
  destinoRequisicao: z.enum(["ESTOQUE_CENTRAL", "OBRA_ESPECIFICA"]),
  obraDestinoId: z.coerce.number().optional(),
  dataNecessidade: z.string().refine((v) => {
    // Parse manual para evitar deslocamento UTC -> dia anterior
    const [y, m, d] = v.split('-');
    if (!y || !m || !d) return false;
    const inputDate = new Date(Number(y), Number(m) - 1, Number(d)); // local midnight
    const todayLocal = new Date();
    todayLocal.setHours(0, 0, 0, 0);
    return inputDate.getTime() > todayLocal.getTime();
  }, { message: "A data de necessidade deve ser futura." }),
  itens: z.array(z.object({
    itemId: z.coerce.number().positive("Selecione um item"),
    quantidade: z.coerce.number().positive("Quantidade deve ser maior que zero")
  }))
    .min(1, "Inclua pelo menos um item"),
  justificativa: z.string().min(3, "Justificativa deve ter ao menos 3 caracteres"),
}).superRefine((data, ctx) => {
  if (data.destinoRequisicao === "OBRA_ESPECIFICA" && !data.obraDestinoId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Obra é obrigatória quando o destino é Obra Específica",
      path: ["obraDestinoId"],
    });
  }
});

type FormValues = z.infer<typeof schema>;

export default function RequisitionsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [itensDisponiveis, setItensDisponiveis] = useState<Item[]>([]);
  const [loadingItens, setLoadingItens] = useState(true);

  // Buscar obras via orval
  const { data: obrasData, isLoading: loadingObras } = useFindAll5({
    nome: "",
  });
  const obras = Array.isArray(obrasData) ? obrasData : [];

  // Buscar usuários do backend
  const { data: usuariosData, isLoading: loadingUsuarios } = useFindAll1();
  const usuarios = Array.isArray(usuariosData) ? usuariosData : [];

  // Buscar itens reais da API
  useEffect(() => {
    const fetchItens = async () => {
      try {
        setLoadingItens(true);
        const itens = await getItens();
        setItensDisponiveis(itens);
      } catch (error) {
        toast.error("Erro ao carregar itens disponíveis");
      } finally {
        setLoadingItens(false);
      }
    };
    fetchItens();
  }, []);

  const defaultDate = useMemo(() => {
    // Gera data padrão +7 dias sem converter para UTC
    const d = new Date();
    d.setDate(d.getDate() + 7);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);
  const minDataNecessidade = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      solicitanteId: user?.id ? Number(user.id) : 0,
      destinoRequisicao: "ESTOQUE_CENTRAL",
      dataNecessidade: defaultDate,
      itens: [{ itemId: 0, quantidade: 1 }],
      justificativa: "",
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "itens" });
  const destino = watch("destinoRequisicao");

  const onSubmit = async (values: FormValues) => {
    try {
      setIsSubmitting(true);
      const payload: CreateRequisicaoDTO = {
        destinoRequisicao: values.destinoRequisicao,
        obraDestinoId: values.obraDestinoId,
        dataNecessidade: values.dataNecessidade,
        itens: values.itens,
        justificativa: values.justificativa,
        rascunho: false,
      };
      const requisicaoCriada = await createRequisicao(payload, values.solicitanteId);
      toast.success("Requisição enviada com sucesso! Status: Pendente de aprovação.");
      
      // Redireciona para a tela de Ordens de Compra onde a requisição aparecerá na seção de Requisições
      setTimeout(() => {
        router.push("/main/logistics/purchase-orders");
      }, 1000);
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao enviar requisição"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAsDraft = async () => {
    const values = watch();
    try {
      setIsSubmitting(true);
      const payload: CreateRequisicaoDTO = {
        destinoRequisicao: values.destinoRequisicao,
        obraDestinoId: values.obraDestinoId,
        dataNecessidade: values.dataNecessidade,
        itens: values.itens.filter(i => i.itemId > 0),
        justificativa: values.justificativa || "",
        rascunho: true,
      };
      if (values.solicitanteId && values.solicitanteId > 0) {
        const rascunho = await createRequisicao(payload, values.solicitanteId);
        toast.success("Rascunho salvo com sucesso!");
        
        // Redireciona para a tela de ordens de compra
        setTimeout(() => {
          router.push("/main/logistics/purchase-orders");
        }, 1000);
      } else {
        toast.error("Selecione o solicitante antes de salvar o rascunho");
        setIsSubmitting(false);
        return;
      }
    } catch (e: any) {
      toast.error(formatError(e, "Erro ao salvar rascunho"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-3">
              <ClipboardList className="h-8 w-8 text-blue-600" />
              Requisição de Compra
            </h1>
            <p className="text-sm text-slate-600 mt-1">Crie uma nova requisição de materiais</p>
          </div>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {/* Informações Básicas */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              Informações Básicas
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Controller
                control={control}
                name="solicitanteId"
                render={({ field }) => (
                  <div>
                    <label className="text-sm font-medium mb-1.5 block text-slate-700">
                      Solicitante <span className="text-red-500">*</span>
                    </label>
                    {loadingUsuarios ? (
                      <Skeleton className="h-10 w-full" />
                    ) : (
                      <Select
                        name={field.name}
                        value={field.value?.toString() || ""}
                        onValueChange={(v) => field.onChange(Number(v))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o solicitante" />
                        </SelectTrigger>
                        <SelectContent>
                          {usuarios.map((usuario) => (
                            <SelectItem key={usuario.id} value={usuario.id!.toString()}>
                              {usuario.nome} {usuario.roleId ? `- ${usuario.roleId}` : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {errors.solicitanteId && (
                      <p className="text-red-600 text-xs mt-1">{errors.solicitanteId.message}</p>
                    )}
                  </div>
                )}
              />

              <Controller
                control={control}
                name="destinoRequisicao"
                render={({ field }) => (
                  <div>
                    <label className="text-sm font-medium mb-1.5 block text-slate-700">
                      Destino da Requisição <span className="text-red-500">*</span>
                    </label>
                    <Select
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o destino" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ESTOQUE_CENTRAL">Estoque Central</SelectItem>
                        <SelectItem value="OBRA_ESPECIFICA">Obra Específica</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              />

              {destino === "OBRA_ESPECIFICA" && (
                <Controller
                  control={control}
                  name="obraDestinoId"
                  render={({ field }) => (
                    <div>
                      <label className="text-sm font-medium mb-1.5 block text-slate-700">
                        Obra <span className="text-red-500">*</span>
                      </label>
                      {loadingObras ? (
                        <Skeleton className="h-11 w-full" />
                      ) : (
                        <Select
                          name={field.name}
                          value={field.value?.toString() || ""}
                          onValueChange={(v) => field.onChange(Number(v))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a obra" />
                          </SelectTrigger>
                          <SelectContent>
                            {obras.map((obra) => (
                              <SelectItem key={obra.id} value={obra.id!.toString()}>
                                {obra.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      {errors.obraDestinoId && (
                        <p className="text-red-600 text-xs mt-1">{errors.obraDestinoId.message}</p>
                      )}
                    </div>
                  )}
                />
              )}

              <Controller
                control={control}
                name="dataNecessidade"
                render={({ field }) => (
                  <div>
                    <label className="text-sm font-medium mb-1.5 block text-slate-700">
                      Data de Necessidade <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...field}
                      type="date"
                      min={minDataNecessidade}
                      aria-invalid={!!errors.dataNecessidade}
                      className="w-full h-11 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    {errors.dataNecessidade && (
                      <p className="text-red-600 text-xs mt-1">{errors.dataNecessidade.message}</p>
                    )}
                  </div>
                )}
              />
            </div>
          </div>

          {/* Itens da Requisição */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
                Itens da Requisição
              </h2>
              <Button
                type="button"
                onClick={() => append({ itemId: 0, quantidade: 1 })}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 flex-shrink-0 w-fit"
              >
                <Plus className="h-4 w-4 mr-1" />
                Adicionar item
              </Button>
            </div>

            <div className="space-y-4">
              {fields.map((field, idx) => (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-4 items-start p-4 border border-slate-200 rounded-lg hover:border-blue-300 transition-colors">
                  <Controller
                    control={control}
                    name={`itens.${idx}.itemId`}
                    render={({ field: f }) => (
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1.5 block">
                          Item <span className="text-red-500">*</span>
                        </label>
                        {loadingItens ? (
                          <Skeleton className="h-11 w-full" />
                        ) : (
                          <SearchableSelect
                            name={f.name}
                            value={f.value?.toString() || ""}
                            onValueChange={(v) => f.onChange(Number(v))}
                            placeholder="Selecione o item"
                            searchPlaceholder="Buscar item..."
                            emptyText="Nenhum item encontrado"
                            options={itensDisponiveis.map((item: Item) => ({
                              value: item.id.toString(),
                              label: `${item.nome} (${item.unidade}) - Estoque: ${item.quantidadeEstoque}`,
                            }))}
                          />
                        )}
                        {errors.itens?.[idx]?.itemId && (
                          <p className="text-red-600 text-xs mt-1">{errors.itens[idx]?.itemId?.message}</p>
                        )}
                      </div>
                    )}
                  />

                  <Controller
                    control={control}
                    name={`itens.${idx}.quantidade`}
                    render={({ field: f }) => (
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1.5 block">
                          Quantidade <span className="text-red-500">*</span>
                        </label>
                        <input
                          {...f}
                          type="number"
                          min={0.01}
                          step={0.01}
                          className="w-32 h-11 border border-slate-300 rounded-md px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Qtd"
                          aria-invalid={!!errors.itens?.[idx]?.quantidade}
                        />
                        {errors.itens?.[idx]?.quantidade && (
                          <p className="text-red-600 text-xs mt-1">{errors.itens[idx]?.quantidade?.message}</p>
                        )}
                      </div>
                    )}
                  />

                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (fields.length > 1) {
                          remove(idx);
                        } else {
                          toast.error("Você precisa ter pelo menos um item na requisição");
                        }
                      }}
                      disabled={fields.length <= 1}
                      className="hover:bg-red-50 hover:text-red-600 h-11"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            {errors.itens && typeof errors.itens.message === 'string' && (
              <p className="text-red-600 text-sm mt-2">{errors.itens.message}</p>
            )}
          </div>

          {/* Justificativa */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
            <Controller
              control={control}
              name="justificativa"
              render={({ field }) => (
                <div>
                  <label className="text-sm font-medium mb-1.5 block text-slate-700">
                    Justificativa <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    {...field}
                    placeholder="Descreva a justificativa para esta requisição..."
                    className="resize-none min-h-[100px]"
                  />
                  {errors.justificativa && (
                    <p className="text-red-600 text-xs mt-1">{errors.justificativa.message}</p>
                  )}
                </div>
              )}
            />
          </div>

          {/* Ações */}
          <div className="flex gap-3 flex-wrap justify-end bg-white rounded-xl shadow-md p-6 border border-slate-200">
            <Button
              type="button"
              variant="ghost"
              onClick={() => window.history.back()}
              disabled={isSubmitting}
              className="hover:bg-slate-100"
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
              <ShoppingCart className="h-4 w-4 mr-2" />
              {isSubmitting ? "Enviando..." : "Enviar Requisição"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
