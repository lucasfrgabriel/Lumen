package com.pucminas.ti.lumen.dto.ordem_compra;

import com.pucminas.ti.lumen.dto.ordem_compra.item_ordem_compra.ItemOrdemRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public record OrdemCompraRequest(
        @NotNull(message = "O ID da requisição de compra é obrigatório")
        Long requisicaoId,

        @NotNull(message = "O ID do fornecedor é obrigatório")
        Long fornecedorId,

        @NotNull(message = "A data prevista de entrega é obrigatória")
        @Future(message = "A data prevista de entrega deve ser no futuro")
        LocalDateTime dataPrevistaEntrega,

        String anexoURL,

        @NotEmpty(message = "A ordem de compra deve conter pelo menos um item")
        @Valid
        List<ItemOrdemRequest> itens
) {
}
