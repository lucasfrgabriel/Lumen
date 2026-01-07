package com.pucminas.ti.lumen.dto.logistica;

import java.time.LocalDateTime;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "DTO para criação de ordem de compra com múltiplos fornecedores")
public record CreateMultiOrdemCompraDTO(
    @Schema(description = "ID da requisição base") Long requisicaoId,
    @Schema(description = "IDs dos fornecedores envolvidos") List<Long> fornecedorIds,
    @Schema(description = "Data prevista de entrega") LocalDateTime dataPrevistaEntrega,
    @Schema(description = "Observações") String observacoes
) {}
