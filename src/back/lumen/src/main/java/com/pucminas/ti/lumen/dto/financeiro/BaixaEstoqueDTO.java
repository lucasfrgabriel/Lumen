package com.pucminas.ti.lumen.dto.financeiro;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BaixaEstoqueDTO {
    private Long obraId;
    private Long categoriaCustoId;
    private List<ItemBaixaDTO> itens;
    private String observacoes;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemBaixaDTO {
        private Long itemId;
        private BigDecimal quantidade;
    }
}