"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as y from "yup";
import { ArrowLeft, Send, XCircle } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/app/components/ui/select";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { InputFile } from "@/app/components/ui/input-file";
import { toast } from "sonner";
import { formatError } from "@/app/lib/axios";
import { useAuth } from "@/app/context/authContext";
import { useCreate4 } from "@/app/lib/api/generated/ocorrencia-controller/ocorrencia-controller";
import type { OcorrenciaDTO } from "@/app/lib/api/model";

type TipoOcorrencia = "FALTA_DE_MATERIAL" | "PROBLEMA_TECNICO" | "SEGURANCA" | "OUTRO";
type NivelUrgencia = "BAIXA" | "MEDIA" | "ALTA";

interface OcorrenciaFormData {
  tipoOcorrencia: TipoOcorrencia;
  descricaoOcorrencia: string;
  nivelUrgencia: NivelUrgencia;
  anexarEvidencia: File[];
}

const reportSchema = y.object({
  tipoOcorrencia: y.string().oneOf(["FALTA_DE_MATERIAL", "PROBLEMA_TECNICO", "SEGURANCA", "OUTRO"], "Tipo de ocorrência inválido").required("Selecione o tipo da ocorrência"),
  descricaoOcorrencia: y.string().min(20, "A descrição deve ter no mínimo 20 caracteres").required("Descrição é obrigatória"),
  nivelUrgencia: y.string().oneOf(["BAIXA", "MEDIA", "ALTA"], "Nível de urgência inválido").required("Selecione o nível de urgência"),
  anexarEvidencia: y.array().of(y.mixed<File>().defined()).optional().default([]),
});

export default function ReportOccurrencePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const obraId = params?.obraId ? Number(params.obraId) : null;
  const taskId = params?.taskId ? Number(params.taskId) : null;

  const methods = useForm<OcorrenciaFormData>({
    resolver: yupResolver(reportSchema),
    defaultValues: {
        nivelUrgencia: "MEDIA",
    }
  });

  const { mutate: createOcorrencia, isPending } = useCreate4();

  const onSubmit = (data: OcorrenciaFormData) => {

    if (!obraId || !taskId || !user?.id) {
        toast.error("Informações essenciais ausentes (Obra, Tarefa ou Usuário).");
        return;
    }

    if (data.anexarEvidencia && data.anexarEvidencia.length > 0) {
      toast.info("Arquivos de evidência serão enviados (simulado).");
    }

    const payload: OcorrenciaDTO = {
      tipoOcorrencia: data.tipoOcorrencia as OcorrenciaDTO['tipoOcorrencia'],
      descricao: data.descricaoOcorrencia,
      nivelUrgencia: data.nivelUrgencia as OcorrenciaDTO['nivelUrgencia'],
      tarefaId: taskId,
      obraId: obraId,
      reportadoPorId: user.id,
      status: "ABERTA",
    };

    createOcorrencia({ data: payload }, {
      onSuccess: () => {
        toast.success("Ocorrência reportada com sucesso!");
        router.back();
      },
      onError: (err) => {
        toast.error(formatError(err as any, "Falha ao reportar ocorrência."));
      },
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 bg-white border-b border-gray-200 flex items-center">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="mr-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-lg font-semibold truncate flex-1">Reportar Ocorrência</h2>
      </div>

      <form onSubmit={methods.handleSubmit(onSubmit)} id="ocorrencia-form" className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-6 pb-20">
        <div className="space-y-2">
          <Label htmlFor="tipoOcorrencia" className="text-sm font-medium text-gray-700">Tipo da Ocorrência *</Label>
          <Controller
            name="tipoOcorrencia"
            control={methods.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full" id="tipoOcorrencia">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FALTA_DE_MATERIAL">Falta de Material</SelectItem>
                  <SelectItem value="PROBLEMA_TECNICO">Problema Técnico</SelectItem>
                  <SelectItem value="SEGURANCA">Segurança</SelectItem>
                  <SelectItem value="OUTRO">Outro</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {methods.formState.errors.tipoOcorrencia && (
            <p className="text-sm text-red-600">{methods.formState.errors.tipoOcorrencia.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="descricaoOcorrencia" className="text-sm font-medium text-gray-700">Descrição Detalhada *</Label>
          <Controller
            name="descricaoOcorrencia"
            control={methods.control}
            render={({ field }) => (
              <Textarea
                {...field}
                id="descricaoOcorrencia"
                placeholder="Descreva o problema encontrado (mínimo 20 caracteres)"
                className="min-h-[100px]"
              />
            )}
          />
          {methods.formState.errors.descricaoOcorrencia && (
            <p className="text-sm text-red-600">{methods.formState.errors.descricaoOcorrencia.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="nivelUrgencia" className="text-sm font-medium text-gray-700">Nível de Urgência *</Label>
          <Controller
            name="nivelUrgencia"
            control={methods.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full" id="nivelUrgencia">
                  <SelectValue placeholder="Selecione a urgência" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BAIXA">Baixa</SelectItem>
                  <SelectItem value="MEDIA">Média</SelectItem>
                  <SelectItem value="ALTA">Alta</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {methods.formState.errors.nivelUrgencia && (
            <p className="text-sm text-red-600">{methods.formState.errors.nivelUrgencia.message}</p>
          )}
        </div>

        <InputFile
          methods={methods}
          name="anexarEvidencia"
          label="Anexar Evidência (Opcional)"
          id="anexarEvidencia"
          accept="image/*,video/*"
          multiple
        />
      </form>

      <div className="sticky bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="gap-2"
          disabled={isPending}
        >
          <XCircle className="w-4 h-4" /> Cancelar
        </Button>
        <Button
          type="submit"
          form="ocorrencia-form"
          className="gap-2"
          isLoading={isPending}
          disabled={isPending}
        >
          <Send className="w-4 h-4" /> Enviar Relatório
        </Button>
      </div>
    </div>
  );
}