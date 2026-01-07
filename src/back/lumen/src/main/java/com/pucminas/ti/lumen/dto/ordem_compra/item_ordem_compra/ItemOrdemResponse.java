package com.pucminas.ti.lumen.dto.ordem_compra.item_ordem_compra;

import java.math.BigDecimal;

public record ItemOrdemResponse(
        Long id,
        Long itemId,
        String itemCodigo,
        String itemNome,
        BigDecimal quantidade,
        BigDecimal valorUnitario
) {
}
