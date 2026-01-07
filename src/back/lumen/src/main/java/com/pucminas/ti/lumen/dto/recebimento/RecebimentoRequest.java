package com.pucminas.ti.lumen.dto.recebimento;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record RecebimentoRequest(
    @NotNull(message = "ID da ordem de compra é obrigatório")
    Long ordemCompraVinculada,
    
    @NotNull(message = "Data de recebimento é obrigatória")
    LocalDateTime dataRecebimento,
    
    @NotEmpty(message = "Lista de itens recebidos não pode estar vazia")
    @Valid
    List<ItemRecebidoDTO> itensRecebidos,
    
    String observacoes
) {}