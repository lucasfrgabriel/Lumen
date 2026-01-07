package com.pucminas.ti.lumen.dto.ordem_compra;

import com.pucminas.ti.lumen.domain.enums.StatusOrdemCompra;
import com.pucminas.ti.lumen.dto.ordem_compra.item_ordem_compra.ItemOrdemResponse;

import java.time.LocalDateTime;
import java.util.List;

public record OrdemCompraResponse(
        Long id,
        Long requisicaoId,
        Long fornecedorId,
        String fornecedorNomeFantasia,
        LocalDateTime dataEmissao,
        LocalDateTime dataPrevistaEntrega,
        StatusOrdemCompra status,
        String anexoURL,
        List<ItemOrdemResponse> itens
) {
}
