"use client";

import { useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import type { WorkData } from "./RegisterObraForm";

interface WorkInformationFormProps {
  data: WorkData;
  onChange: (data: Partial<WorkData>) => void;
  onNext: () => void;
  onPrev: () => void;
  onCancel: () => void;
}

const tiposObra = [
  { value: "RESIDENCIAL", label: "Residencial" },
  { value: "COMERCIAL", label: "Comercial" },
  { value: "INDUSTRIAL", label: "Industrial" },
  { value: "RURAL", label: "Rural" }
];

const statusObra = [
  { value: "EM_PLANEJAMENTO", label: "Em Planejamento" },
  { value: "CONCLUIDA", label: "Concluída" }
];

export function WorkInformationForm({ data, onChange, onNext, onPrev, onCancel }: WorkInformationFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!data.nome.trim()) {
      newErrors.nome = "Nome da obra é obrigatório";
    }

    if (!data.tipoObra) {
      newErrors.tipoObra = "Tipo da obra é obrigatório";
    }

    if (!data.statusObra) {
      newErrors.statusObra = "Status da obra é obrigatório";
    }

    if (data.orcamento !== undefined && data.orcamento < 0) {
      newErrors.orcamento = "Orçamento não pode ser negativo";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateForm()) {
      onNext();
    }
  };

  const handleInputChange = (field: keyof WorkData, value: string | number) => {
    onChange({ [field]: value });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const formatCurrency = (value: string): number => {
    // Remove all non-numeric characters
    const numericValue = value.replace(/\D/g, '');
    return numericValue ? parseInt(numericValue) / 100 : 0;
  };

  const formatCurrencyDisplay = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-lg p-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Informações da Obra
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Nome da Obra */}
          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Nome da Obra
            </label>
            <Input
              name="nome"
              type="text"
              placeholder="Ex: Residencial Primavera"
              value={data.nome}
              onChange={(value) => {
                const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                handleInputChange("nome", v);
              }}
              className={errors.nome ? "border-red-500" : ""}
            />
            {errors.nome && (
              <p className="text-sm text-red-500">{errors.nome}</p>
            )}
          </div>

          {/* Tipo da Obra */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Tipo da Obra
            </label>
            <Select
              name="tipoObra"
              value={data.tipoObra}
              onValueChange={(value) => handleInputChange("tipoObra", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {tiposObra.map((tipo) => (
                  <SelectItem key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.tipoObra && (
              <p className="text-sm text-red-500">{errors.tipoObra}</p>
            )}
          </div>

          {/* Status da Obra */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Status da Obra
            </label>
            <Select
              name="statusObra"
              value={data.statusObra}
              onValueChange={(value) => handleInputChange("statusObra", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                {statusObra.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.statusObra && (
              <p className="text-sm text-red-500">{errors.statusObra}</p>
            )}
          </div>

          {/* Data de Início */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Data de Início
            </label>
            <div className="relative">
              <Input
                name="dataInicio"
                type="date"
                value={data.dataInicio}
                onChange={(value) => {
                  const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                  handleInputChange("dataInicio", v);
                }}
                className="pr-10"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Data de Fim */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Data de Fim (Prevista)
            </label>
            <div className="relative">
              <Input
                name="dataFim"
                type="date"
                value={data.dataFim}
                onChange={(value) => {
                  const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                  handleInputChange("dataFim", v);
                }}
                className="pr-10"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Orçamento */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Orçamento (R$)
            </label>
            <Input
              name="orcamento"
              type="text"
              placeholder="R$ 0,00"
              value={data.orcamento ? formatCurrencyDisplay(data.orcamento) : ""}
              onChange={(value) => {
                const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                handleInputChange("orcamento", formatCurrency(v));
              }}
              className={errors.orcamento ? "border-red-500" : ""}
            />
            {errors.orcamento && (
              <p className="text-sm text-red-500">{errors.orcamento}</p>
            )}
          </div>

          {/* Descrição */}
          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Descrição da Obra
            </label>
            <Textarea
              name="descricao"
              placeholder="Descreva os detalhes da obra, objetivos, características especiais..."
              value={data.descricao}
              onChange={(e) => handleInputChange("descricao", e.target.value)}
              className="resize-none"
            />
            <p className="text-xs text-gray-500">
              Opcional: Adicione informações adicionais sobre a obra
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="px-6"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onPrev}
            className="px-6"
          >
            Anterior
          </Button>
          <Button
            type="button"
            onClick={handleNext}
            className="px-6 bg-primary hover:bg-primary/90 text-white"
          >
            Próximo
          </Button>
        </div>
      </div>
    </div>
  );
}
