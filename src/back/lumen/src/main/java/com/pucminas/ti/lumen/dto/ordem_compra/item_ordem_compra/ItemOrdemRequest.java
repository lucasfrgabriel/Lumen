package com.pucminas.ti.lumen.dto.ordem_compra.item_ordem_compra;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record ItemOrdemRequest(
        @NotNull(message = "O ID do item é obrigatório")
        Long itemId,

        @NotNull(message = "A quantidade é obrigatória")
        @Positive(message = "A quantidade deve ser maior que zero")
        BigDecimal quantidade,

        @NotNull(message = "O valor unitário é obrigatório")
        @Positive(message = "O valor unitário deve ser maior que zero")
        BigDecimal valorUnitario
) {
}
