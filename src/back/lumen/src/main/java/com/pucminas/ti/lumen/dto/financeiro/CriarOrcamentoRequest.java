package com.pucminas.ti.lumen.dto.financeiro;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CriarOrcamentoRequest {
    
    @NotNull(message = "Obra é obrigatória")
    private Long obraId;
    
    @NotNull(message = "Responsável é obrigatório")
    private Long responsavelId;
    
    @Valid
    @NotNull(message = "Itens são obrigatórios")
    private List<ItemOrcamentoRequest> itens;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemOrcamentoRequest {
        
        @NotNull(message = "Categoria de custo é obrigatória")
        private Long categoriaCustoId;
        
        @NotNull(message = "Valor orçado é obrigatório")
        @Positive(message = "Valor orçado deve ser positivo")
        private BigDecimal valorOrcado;
    }
}