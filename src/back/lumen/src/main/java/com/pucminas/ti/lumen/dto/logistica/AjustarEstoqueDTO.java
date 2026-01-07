package com.pucminas.ti.lumen.dto.logistica;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Schema(description = "Payload para ajuste direto de estoque (entrada ou saída líquida)")
public record AjustarEstoqueDTO(
	@Schema(description = "ID do item de estoque a ajustar", example = "42") @NotNull Long itemId,
	@Schema(description = "Quantidade a somar ao estoque (use negativo para reduzir)", example = "10") @Positive Integer quantidade,
	@Schema(description = "Observações do ajuste", example = "Correção de inventário") String observacoes
) {}
