package com.pucminas.ti.lumen.dto.logistica;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Resposta do registro de recebimento de materiais")
public record RegistrarEntradaResponse(
        @Schema(description = "ID da Ordem de Compra", example = "10") Long ordemCompraId,
        @Schema(description = "Quantidade de linhas de itens processadas", example = "3") int itensProcessados,
        @Schema(description = "Status da operação", example = "success") String status,
        @Schema(description = "Mensagem detalhando o resultado", example = "Entrada registrada com sucesso") String mensagem
) {
    public static RegistrarEntradaResponse ok(Long ocId, int count) {
        return new RegistrarEntradaResponse(ocId, count, "success", "Entrada registrada com sucesso");
    }

    public static RegistrarEntradaResponse error(Long ocId, String msg) {
        return new RegistrarEntradaResponse(ocId, 0, "error", msg);
    }
}
