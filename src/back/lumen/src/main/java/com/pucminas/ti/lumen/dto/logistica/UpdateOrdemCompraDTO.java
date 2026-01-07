package com.pucminas.ti.lumen.dto.logistica;

import java.time.LocalDateTime;

import com.pucminas.ti.lumen.domain.enums.StatusOrdemCompra;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "DTO para atualização parcial de Ordem de Compra")
public record UpdateOrdemCompraDTO(
	@Schema(description = "Novo status da ordem", example = "EM_TRANSITO") StatusOrdemCompra status,
	@Schema(description = "Nova data prevista de entrega", example = "2025-12-01T10:00:00") LocalDateTime dataPrevistaEntrega,
	@Schema(description = "Observações da ordem", example = "Pagamento em 30 dias, frete CIF") String observacoes
) {}
