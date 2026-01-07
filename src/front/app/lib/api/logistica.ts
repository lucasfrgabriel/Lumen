// API client manual para Logística
// TODO: Substituir por cliente gerado via orval quando backend estiver rodando
import { api } from "../axios";

// ==================== TYPES ====================
export interface Item {
  id: number;
  nome: string;
  descricao?: string;
  unidade: string;
  quantidadeEstoque: number;
}

export interface RequisicaoCompraItemDetalhe {
  id: number;
  itemId?: number; // fallback if backend sends only id reference
  item?: { id: number; nome?: string; name?: string };
  quantidade: number; // normalizado para number (backend usa BigDecimal)
}

export interface RequisicaoCompra {
  id: number;
  solicitante: { id: number; name?: string; nome?: string };
  obraDestino?: { id: number; nome: string };
  destinoRequisicao: "ESTOQUE_CENTRAL" | "OBRA_ESPECIFICA";
  dataNecessidade: string; // ISO date
  justificativa: string;
  status: "RASCUNHO" | "PENDENTE" | "APROVADA" | "REJEITADA" | "ATENDIDA";
  createdAt: string;
  itens?: RequisicaoCompraItemDetalhe[]; // pode não vir no listar, mas vem no buscar por id
}

export interface ItemRequisicao {
  itemId: number;
  quantidade: number;
}

export interface CreateRequisicaoDTO {
  destinoRequisicao: "ESTOQUE_CENTRAL" | "OBRA_ESPECIFICA";
  obraDestinoId?: number;
  dataNecessidade: string;
  itens: ItemRequisicao[];
  justificativa: string;
  rascunho?: boolean;
}

export interface OrdemCompra {
  id: number;
  requisicaoCompra: RequisicaoCompra;
  fornecedor: { id: number; nome?: string; nomeFantasia?: string; razaoSocial?: string };
  fornecedores?: { id: number; nomeFantasia?: string; razaoSocial?: string }[];
  dataEmissao: string;
  dataPrevistaEntrega: string;
  status: "APROVADA" | "ENVIADA_FORNECEDOR" | "EM_TRANSITO" | "RECEBIDA" | "RECEBIDA_PARCIALMENTE";
  anexoURL?: string;
  observacoes?: string;
  itens?: Array<{
    id: number;
    item: { id: number; nome?: string; codigo?: string; unidade?: string; unidadeMedida?: string };
    quantidade: number | string;
    valorUnitario: number | string;
    fornecedor?: { id: number; nomeFantasia?: string; razaoSocial?: string };
  }>;
  quantidade?: number | string;
}

export interface Fornecedor {
  id: number;
  nomeFantasia?: string;
  razaoSocial?: string;
  cnpj?: string;
  createdAt?: string; // backend fornece LocalDateTime
}

export interface UpdateOrdemCompraDTO {
  status?: string;
  dataPrevistaEntrega?: string;
  anexoURL?: string;
}

export interface MovimentacaoEstoque {
  id: number;
  item: Item;
  tipo: "ENTRADA" | "SAIDA" | "AJUSTE" | "TRANSFERENCIA";
  quantidade: number;
  custoUnitario?: number;
  custoTotal?: number;
  observacoes?: string;
  obraDestino?: { id: number; nome: string };
  solicitante: { id: number; name: string };
  createdAt: string;
}

export interface RegistrarEntradaDTO {
  ordemCompraId: number;
  dataRecebimento: string;
  itensRecebidos: Array<{
    itemId: number;
    quantidadeRecebida: number;
    qualidade: "CONFORME" | "NAO_CONFORME";
  }>;
  observacoes?: string;
  notaFiscalURL?: string;
}

export interface AjustarEstoqueDTO {
  itemId: number;
  quantidade: number;
  observacoes: string;
}

export interface TransferirMaterialDTO {
  itemId: number;
  quantidade: number;
  obraDestinoId: number;
  observacoes?: string;
}

// ==================== API CALLS ====================

// REQUISIÇÕES
export const getRequisicoes = async (params?: { status?: string }) => {
  const { data } = await api.get<RequisicaoCompra[]>("/api/logistica/requisicoes", { params });
  return data;
};

export const createRequisicao = async (dto: CreateRequisicaoDTO, solicitanteId?: number) => {
  // Backend exige solicitanteId como request parameter (Spring @RequestParam)
  const { data } = await api.post<RequisicaoCompra>(
    "/api/logistica/requisicoes",
    dto,
    {
      params: solicitanteId ? { solicitanteId } : undefined,
    }
  );
  return data;
};

export const getRequisicaoById = async (id: number) => {
  const { data } = await api.get<RequisicaoCompra>(`/api/logistica/requisicoes/${id}`);
  // Normaliza quantidade caso venha como string decimal
  if (data.itens) {
    data.itens = data.itens.map(it => ({
      ...it,
      quantidade: typeof it.quantidade === 'string' ? parseFloat(it.quantidade) : it.quantidade
    }));
  }
  return data;
};

export const getRequisicoesAprovadasSemOrdem = async () => {
  const { data } = await api.get<RequisicaoCompra[]>("/api/logistica/requisicoes/aprovadas-sem-ordem");
  return data;
};

export const aprovarRequisicao = async (id: number) => {
  const { data } = await api.post<RequisicaoCompra>(`/api/logistica/requisicoes/${id}/aprovar`);
  return data;
};

export const rejeitarRequisicao = async (id: number) => {
  const { data } = await api.post<RequisicaoCompra>(`/api/logistica/requisicoes/${id}/rejeitar`);
  return data;
};

// ITENS (catálogo)
export const getItens = async (params?: { nome?: string }) => {
  const { data } = await api.get<Item[]>("/api/logistica/inventario/itens", { params });
  return data;
};

export const getItemById = async (id: number) => {
  const { data } = await api.get<Item>(`/api/logistica/inventario/itens/${id}`);
  return data;
};

export const criarItem = async (item: Omit<Item, 'id'>) => {
  // Preenche ambos os campos de unidade para compatibilidade com schema legacy
  const payload = {
    ...item,
    unidadeMedida: item.unidade,
  };
  const { data } = await api.post<Item>("/api/logistica/inventario/itens", payload);
  return data;
};

// ORDENS DE COMPRA
export const getOrdensCompra = async (params?: { status?: string; fornecedor?: string; obra?: string }) => {
  const { data } = await api.get<OrdemCompra[]>("/api/logistica/ordens-compra", { params });
  return data;
};

export const getOrdemCompraById = async (id: number) => {
  const { data } = await api.get<OrdemCompra>(`/api/logistica/ordens-compra/${id}`);
  return data;
};

export const updateOrdemCompra = async (id: number, dto: UpdateOrdemCompraDTO) => {
  const { data } = await api.patch<OrdemCompra>(`/api/logistica/ordens-compra/${id}`, dto);
  return data;
};

export const createOrdemCompra = async (params: { requisicaoId: number; fornecedorId: number; dataPrevistaEntrega: string; observacoes?: string }) => {
  // Backend espera request params, corpo vazio
  const { data } = await api.post<OrdemCompra>("/api/logistica/ordens-compra", null, { params });
  return data;
};

export const createMultiOrdemCompra = async (body: { requisicaoId: number; fornecedorIds: number[]; dataPrevistaEntrega: string; observacoes?: string }) => {
  const { data } = await api.post<OrdemCompra>("/api/logistica/ordens-compra/multi", {
    requisicaoId: body.requisicaoId,
    fornecedorIds: body.fornecedorIds,
    dataPrevistaEntrega: body.dataPrevistaEntrega,
    observacoes: body.observacoes
  });
  return data;
};

export const updatePrecosOrdemCompra = async (id: number, itens: Array<{ itemOrdemId: number; valorUnitario: number }>) => {
  const { data } = await api.patch<OrdemCompra>(`/api/logistica/ordens-compra/${id}/precos`, itens);
  return data;
};

export const updateItensFornecedorPreco = async (id: number, itens: Array<{ itemOrdemId: number; fornecedorId?: number; valorUnitario?: number }>) => {
  const { data } = await api.patch<OrdemCompra>(`/api/logistica/ordens-compra/${id}/itens-fornecedor-preco`, itens);
  return data;
};

export const uploadAnexoOrdemCompra = async (id: number, file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post<{ url: string }>(`/api/logistica/ordens-compra/${id}/anexo`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

// RECEBIMENTO
export const registrarEntrada = async (dto: RegistrarEntradaDTO) => {
  const { data } = await api.post<MovimentacaoEstoque>("/api/logistica/recebimentos", dto);
  return data;
};

// INVENTÁRIO
export const getInventario = async (params?: { nome?: string; codigo?: string }) => {
  const { data } = await api.get<Item[]>("/api/logistica/inventario", { params });
  return data;
};

export const getItensEstoqueBaixo = async () => {
  const { data } = await api.get<Item[]>("/api/logistica/inventario/estoque-baixo");
  return data;
};

export const getHistoricoMovimentacao = async (itemId: number, params?: { page?: number; size?: number }) => {
  const { data } = await api.get<{ content: MovimentacaoEstoque[]; totalPages: number; totalElements: number }>(
    `/api/logistica/inventario/${itemId}/movimentacoes`,
    { params }
  );
  return data;
};

export const ajustarEstoque = async (dto: AjustarEstoqueDTO) => {
  const { data } = await api.post<MovimentacaoEstoque>("/api/logistica/inventario/ajustar", dto);
  return data;
};

export const transferirMaterial = async (dto: TransferirMaterialDTO) => {
  const { data } = await api.post<MovimentacaoEstoque>("/api/logistica/inventario/transferir", dto);
  return data;
};

export const exportarRelatorioInventario = async () => {
  const { data } = await api.get("/api/logistica/inventario/relatorio", {
    responseType: "blob",
  });
  return data;
};

// OBRAS (para dropdown)
export const getObras = async () => {
  const { data } = await api.get<Array<{ id: number; nome: string }>>("/api/obras");
  return data;
};

export const getFornecedores = async () => {
  const { data } = await api.get<Fornecedor[]>("/api/fornecedores");
  return data;
};

export const createFornecedor = async (dto: { nomeFantasia: string; razaoSocial: string; cnpj: string }) => {
  const { data } = await api.post<Fornecedor>("/api/fornecedores", dto);
  return data;
};
