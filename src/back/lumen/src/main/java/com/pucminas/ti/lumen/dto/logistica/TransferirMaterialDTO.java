package com.pucminas.ti.lumen.dto.logistica;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Schema(description = "Payload para transferência de material do estoque central para uma obra")
public record TransferirMaterialDTO(
	@Schema(description = "ID do item a transferir", example = "42") @NotNull Long itemId,
	@Schema(description = "Quantidade a transferir", example = "5") @Positive Integer quantidade,
	@Schema(description = "ID da obra destino", example = "7") @NotNull Long obraDestinoId,
	@Schema(description = "Observações complementares", example = "Transferência para etapa de fundação") String observacoes
) {}
