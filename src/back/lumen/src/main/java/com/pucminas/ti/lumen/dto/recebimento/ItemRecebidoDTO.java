package com.pucminas.ti.lumen.dto.recebimento;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ItemRecebidoDTO(
    @NotNull(message = "ID do item é obrigatório")
    Long itemId,
    
    @NotNull(message = "Quantidade é obrigatória")
    @Min(value = 1, message = "Quantidade deve ser maior que zero")
    Integer quantidade,
    
    @NotNull(message = "Status de conformidade é obrigatório")
    Boolean conforme
) {}