package com.pucminas.ti.lumen.dto.requisicao_compra;

import com.pucminas.ti.lumen.domain.enums.DestinoRequisicao;
import com.pucminas.ti.lumen.domain.enums.StatusRequisicao;

import java.time.LocalDate;

public record RequisicaoCompraResponse(
    Long id,
    LocalDate dataNecessidade,
    String justificativa,

    DestinoRequisicao destino,
    StatusRequisicao statusRequisicao,

    Long solicitanteId,
    Long obraId
) {
}
