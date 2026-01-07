package com.pucminas.ti.lumen.dto.logistica;

import java.time.LocalDate;
import java.util.List;

import com.pucminas.ti.lumen.domain.enums.DestinoRequisicao;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "DTO para criação de Requisição de Compra")
public record CreateRequisicaoCompraDTO(
    @Schema(description = "Destino da requisição", example = "ESTOQUE_CENTRAL") @NotNull DestinoRequisicao destinoRequisicao,
    @Schema(description = "ID da obra destino (quando destino for OBRA_ESPECIFICA)", example = "15") Long obraDestinoId,
    @Schema(description = "Data de necessidade do material", example = "2025-11-30") @NotNull @FutureOrPresent LocalDate dataNecessidade,
    @Schema(description = "Lista de itens solicitados") @Size(min = 0) List<ItemQuantidadeDTO> itens,
    @Schema(description = "Justificativa da requisição", example = "Reposição de materiais básicos") @NotBlank String justificativa,
    @Schema(description = "Se true, salva como rascunho") boolean rascunho
) {
    @Schema(description = "Item + quantidade solicitada")
    public record ItemQuantidadeDTO(
        @Schema(description = "ID do item (opcional em rascunho)", example = "42") Long itemId,
        @Schema(description = "Quantidade solicitada", example = "100") @NotNull Integer quantidade
    ) {}
}
