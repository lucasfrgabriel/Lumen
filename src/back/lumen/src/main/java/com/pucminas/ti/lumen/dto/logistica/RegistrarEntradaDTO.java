package com.pucminas.ti.lumen.dto.logistica;

import java.time.LocalDateTime;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(description = "DTO para registrar recebimento de materiais de uma Ordem de Compra")
public record RegistrarEntradaDTO(
    @Schema(description = "ID da Ordem de Compra", example = "10") @NotNull Long ordemCompraId,
    @Schema(description = "Data/hora do recebimento", example = "2025-11-07T14:00:00") @NotNull LocalDateTime dataRecebimento,
    @Schema(description = "Itens efetivamente recebidos") List<ItemRecebidoDTO> itensRecebidos,
    @Schema(description = "Observações gerais", example = "Caixas sem avarias") String observacoes,
    @Schema(description = "URL da nota fiscal associada", example = "https://storage.example/nf-123.pdf") String notaFiscalURL
) {
    @Schema(description = "Item recebido com a avaliação de qualidade")
    public record ItemRecebidoDTO(
        @Schema(description = "ID do item", example = "42") @NotNull Long itemId,
        @Schema(description = "Quantidade recebida", example = "50") @NotNull Integer quantidadeRecebida,
        @Schema(description = "Descrição simples da qualidade", example = "APROVADO") @NotNull String qualidade
    ) {}
}
