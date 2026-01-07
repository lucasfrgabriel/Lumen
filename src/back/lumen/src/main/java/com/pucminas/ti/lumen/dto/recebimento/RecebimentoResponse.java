package com.pucminas.ti.lumen.dto.recebimento;

public record RecebimentoResponse(
    String status,
    String mensagem,
    boolean estoqueAtualizado
) {
    public static RecebimentoResponse success() {
        return new RecebimentoResponse(
            "success",
            "Entrada registrada. Estoque atualizado.",
            true
        );
    }

    public static RecebimentoResponse error(String message) {
        return new RecebimentoResponse(
            "error",
            message,
            false
        );
    }
}