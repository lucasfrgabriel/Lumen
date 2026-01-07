package com.pucminas.ti.lumen.dto.logistica;

import java.math.BigDecimal;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "DTO para atualização de preço de item da ordem de compra")
public record ItemPrecoDTO(
    @Schema(description = "ID do item da ordem de compra", example = "123") Long itemOrdemId,
    @Schema(description = "Valor unitário do item", example = "125.50") BigDecimal valorUnitario
) {}
