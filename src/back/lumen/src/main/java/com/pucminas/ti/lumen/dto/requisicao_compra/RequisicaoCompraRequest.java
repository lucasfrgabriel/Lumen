package com.pucminas.ti.lumen.dto.requisicao_compra;

import com.pucminas.ti.lumen.domain.enums.DestinoRequisicao;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record RequisicaoCompraRequest(
        @NotNull(message = "O ID do solicitante é obrigatório")
        Long solicitanteId,

        @NotNull(message = "O ID da obra de destino é obrigatório")
        Long obraDestinoId,

        @NotNull(message = "O destino da requisição é obrigatório")
        DestinoRequisicao destinoRequisicao,

        @NotNull(message = "A data de necessidade é obrigatória")
        @FutureOrPresent(message = "A data de necessidade não pode ser no passado")
        LocalDate dataNecessidade,

        @NotBlank(message = "A justificativa é obrigatória")
        String justificativa
) {
}
