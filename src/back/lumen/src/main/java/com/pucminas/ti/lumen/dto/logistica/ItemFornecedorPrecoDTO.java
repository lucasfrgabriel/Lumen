package com.pucminas.ti.lumen.dto.logistica;

import java.math.BigDecimal;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Atualiza fornecedor e preço de item da ordem de compra")
public record ItemFornecedorPrecoDTO(
    @Schema(description = "ID do item da ordem", example = "10") Long itemOrdemId,
    @Schema(description = "ID do fornecedor que fornece este item", example = "3") Long fornecedorId,
    @Schema(description = "Novo valor unitário", example = "57.90") BigDecimal valorUnitario
) {}
