"use client";

import { useState, useEffect } from "react";
import { Calendar, ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/app/components/ui/select";
import type { ClientData } from "./RegisterObraForm";

interface ClientInformationFormProps {
  data: ClientData;
  onChange: (data: Partial<ClientData>) => void;
  onNext: () => void;
  onCancel: () => void;
}

const estadosCivis = [
  { value: "solteiro", label: "Solteiro(a)" },
  { value: "casado", label: "Casado(a)" },
  { value: "divorciado", label: "Divorciado(a)" },
  { value: "viuvo", label: "Viúvo(a)" },
  { value: "uniao_estavel", label: "União Estável" }
];

const generos = [
  { value: "masculino", label: "Masculino" },
  { value: "feminino", label: "Feminino" },
  { value: "outro", label: "Outro" },
  { value: "nao_informar", label: "Prefiro não informar" }
];

const estados = [
  { value: "AC", label: "Acre" },
  { value: "AL", label: "Alagoas" },
  { value: "AP", label: "Amapá" },
  { value: "AM", label: "Amazonas" },
  { value: "BA", label: "Bahia" },
  { value: "CE", label: "Ceará" },
  { value: "DF", label: "Distrito Federal" },
  { value: "ES", label: "Espírito Santo" },
  { value: "GO", label: "Goiás" },
  { value: "MA", label: "Maranhão" },
  { value: "MT", label: "Mato Grosso" },
  { value: "MS", label: "Mato Grosso do Sul" },
  { value: "MG", label: "Minas Gerais" },
  { value: "PA", label: "Pará" },
  { value: "PB", label: "Paraíba" },
  { value: "PR", label: "Paraná" },
  { value: "PE", label: "Pernambuco" },
  { value: "PI", label: "Piauí" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "RN", label: "Rio Grande do Norte" },
  { value: "RS", label: "Rio Grande do Sul" },
  { value: "RO", label: "Rondônia" },
  { value: "RR", label: "Roraima" },
  { value: "SC", label: "Santa Catarina" },
  { value: "SP", label: "São Paulo" },
  { value: "SE", label: "Sergipe" },
  { value: "TO", label: "Tocantins" }
];

const cidades = [
  { value: "belo-horizonte", label: "Belo Horizonte" },
  { value: "contagem", label: "Contagem" },
  { value: "uberlandia", label: "Uberlândia" },
  { value: "juiz-de-fora", label: "Juiz de Fora" },
  { value: "betim", label: "Betim" },
  { value: "montes-claros", label: "Montes Claros" },
  { value: "ribeirao-das-neves", label: "Ribeirão das Neves" },
  { value: "uberaba", label: "Uberaba" },
  { value: "governador-valadares", label: "Governador Valadares" },
  { value: "ipatinga", label: "Ipatinga" }
];

export function ClientInformationForm({ data, onChange, onNext, onCancel }: ClientInformationFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoadingCep, setIsLoadingCep] = useState(false);

  // Função para buscar CEP via ViaCEP
  const buscarCep = async (cep: string) => {
    const cepLimpo = cep.replace(/\D/g, '');

    if (cepLimpo.length !== 8) return;

    setIsLoadingCep(true);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const endereco = await response.json();

      if (!endereco.erro) {
        onChange({
          endereco: `${endereco.logradouro}, ${endereco.bairro}`,
          cidade: endereco.localidade,
          estado: endereco.uf
        });
      } else {
        setErrors(prev => ({ ...prev, cep: "CEP não encontrado" }));
      }
    } catch (error) {
      setErrors(prev => ({ ...prev, cep: "Erro ao buscar CEP" }));
    } finally {
      setIsLoadingCep(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!data.nome.trim()) {
      newErrors.nome = "Nome é obrigatório";
    }

    if (!data.sobrenome.trim()) {
      newErrors.sobrenome = "Sobrenome é obrigatório";
    }

    if (!data.telefone.trim()) {
      newErrors.telefone = "Telefone é obrigatório";
    }

    if (!data.email.trim()) {
      newErrors.email = "E-mail é obrigatório";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = "E-mail inválido";
    }

    if (!data.estadoCivil) {
      newErrors.estadoCivil = "Estado civil é obrigatório";
    }

    if (!data.genero) {
      newErrors.genero = "Gênero é obrigatório";
    }

    if (!data.cidade.trim()) {
      newErrors.cidade = "Cidade é obrigatória";
    }

    if (!data.estado.trim()) {
      newErrors.estado = "Estado é obrigatório";
    }

    if (!data.cep.trim()) {
      newErrors.cep = "CEP é obrigatório";
    } else if (!/^\d{5}-?\d{3}$/.test(data.cep)) {
      newErrors.cep = "CEP inválido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateForm()) {
      onNext();
    }
  };

  const handleInputChange = (field: keyof ClientData, value: string) => {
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

  return (
    <div className="w-full">
      <div className="bg-white rounded-lg p-8">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Nome */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Nome do Cliente
            </label>
            <Input
              name="nome"
              type="text"
              placeholder="Digite o nome"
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

          {/* Sobrenome */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Sobrenome do Cliente
            </label>
            <Input
              name="sobrenome"
              type="text"
              placeholder="Digite o sobrenome"
              value={data.sobrenome}
              onChange={(value) => {
                const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                handleInputChange("sobrenome", v);
              }}
              className={errors.sobrenome ? "border-red-500" : ""}
            />
            {errors.sobrenome && (
              <p className="text-sm text-red-500">{errors.sobrenome}</p>
            )}
          </div>

          {/* Telefone */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Telefone
            </label>
            <Input
              name="telefone"
              type="tel"
              placeholder="(11) 99999-9999"
              value={data.telefone}
              onChange={(value) => {
                const incoming = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                // Format phone as user types
                let raw = incoming.replace(/\D/g, '');
                if (raw.length >= 11) {
                  raw = `(${raw.substring(0, 2)}) ${raw.substring(2, 7)}-${raw.substring(7, 11)}`;
                } else if (raw.length >= 7) {
                  raw = `(${raw.substring(0, 2)}) ${raw.substring(2, 7)}-${raw.substring(7)}`;
                } else if (raw.length >= 2) {
                  raw = `(${raw.substring(0, 2)}) ${raw.substring(2)}`;
                } else if (raw.length > 0) {
                  raw = `(${raw}`;
                }
                handleInputChange("telefone", raw);
              }}
              maxLength={15}
              className={errors.telefone ? "border-red-500" : ""}
            />
            {errors.telefone && (
              <p className="text-sm text-red-500">{errors.telefone}</p>
            )}
          </div>

          {/* E-mail */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              E-mail
            </label>
            <Input
              name="email"
              type="email"
              placeholder="cliente@exemplo.com"
              value={data.email}
              onChange={(value) => {
                const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                handleInputChange("email", v);
              }}
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Data de Nascimento */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Data de Nascimento
            </label>
            <div className="relative">
              <Input
                name="dataNascimento"
                type="date"
                value={data.dataNascimento}
                onChange={(value) => {
                  const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                  handleInputChange("dataNascimento", v);
                }}
                className="pr-10"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Estado Civil */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Estado Civil
            </label>
            <Select
              name="estadoCivil"
              value={data.estadoCivil}
              onValueChange={(value) => handleInputChange("estadoCivil", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o estado civil" />
              </SelectTrigger>
              <SelectContent>
                {estadosCivis.map((estado) => (
                  <SelectItem key={estado.value} value={estado.value}>
                    {estado.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.estadoCivil && (
              <p className="text-sm text-red-500">{errors.estadoCivil}</p>
            )}
          </div>

          {/* Gênero */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Gênero
            </label>
            <Select
              name="genero"
              value={data.genero}
              onValueChange={(value) => handleInputChange("genero", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o gênero" />
              </SelectTrigger>
              <SelectContent>
                {generos.map((genero) => (
                  <SelectItem key={genero.value} value={genero.value}>
                    {genero.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.genero && (
              <p className="text-sm text-red-500">{errors.genero}</p>
            )}
          </div>

          {/* Nacionalidade */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Nacionalidade
            </label>
            <Input
              name="nacionalidade"
              type="text"
              placeholder="Ex: Brasileira"
              value={data.nacionalidade}
              onChange={(value) => {
                const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                handleInputChange("nacionalidade", v);
              }}
            />
          </div>

          {/* CEP */}
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-gray-700">
              CEP *
            </label>
            <div className="relative">
              <Input
                name="cep"
                type="text"
                placeholder="00000-000"
                value={data.cep}
                onChange={(value) => {
                  const incoming = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                  // Format CEP as user types
                  let raw = incoming.replace(/\D/g, '');
                  if (raw.length >= 5) {
                    raw = raw.substring(0, 5) + '-' + raw.substring(5, 8);
                  }
                  handleInputChange("cep", raw);

                  // Buscar CEP automaticamente quando completo
                  if (raw.length === 9) {
                    buscarCep(raw);
                  }
                }}
                maxLength={9}
                className={errors.cep ? "border-red-500" : ""}
              />
              {isLoadingCep && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                </div>
              )}
            </div>
            {errors.cep && (
              <p className="text-sm text-red-500">{errors.cep}</p>
            )}
          </div>

          {/* Endereço e Número */}
          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Endereço *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
              <div className="md:col-span-4">
                <Input
                  name="endereco"
                  type="text"
                  placeholder="Rua, bairro"
                  value={data.endereco}
                  onChange={(value) => {
                    const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                    handleInputChange("endereco", v);
                  }}
                />
              </div>
              <div className="md:col-span-2">
                <Input
                  name="numero"
                  type="text"
                  placeholder="Número"
                  value={(data as any).numero || ''}
                  onChange={(value) => {
                    const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                    handleInputChange("numero" as any, v);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Cidade */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Cidade *
            </label>
            <Input
              name="cidade"
              type="text"
              placeholder="Digite a cidade"
              value={data.cidade}
              onChange={(value) => {
                const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                handleInputChange("cidade", v);
              }}
              className={errors.cidade ? "border-red-500" : ""}
            />
            {errors.cidade && (
              <p className="text-sm text-red-500">{errors.cidade}</p>
            )}
          </div>

          {/* Estado */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Estado *
            </label>
            <Input
              name="estado"
              type="text"
              placeholder="Digite o estado"
              value={data.estado}
              onChange={(value) => {
                const v = typeof value === 'string' ? value : (value as any)?.target?.value ?? '';
                handleInputChange("estado", v);
              }}
              className={errors.estado ? "border-red-500" : ""}
            />
            {errors.estado && (
              <p className="text-sm text-red-500">{errors.estado}</p>
            )}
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
