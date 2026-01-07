package com.pucminas.ti.lumen.dto;

public record ItemResponse(
        Long id,
        String codigo,
        String nome,
        String unidadeMedida,
        Integer quantidadeEstoque
) {
}
