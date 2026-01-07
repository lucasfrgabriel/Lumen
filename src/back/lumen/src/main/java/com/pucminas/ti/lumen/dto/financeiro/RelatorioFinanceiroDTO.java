package com.pucminas.ti.lumen.dto.financeiro;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RelatorioFinanceiroDTO {
    private Long obraId;
    private String obraNome;
    private List<ComparativoCategoriaDTO> categorias;
    private BigDecimal totalOrcado;
    private BigDecimal totalRealizado;
    private BigDecimal percentualGasto;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ComparativoCategoriaDTO {
        private Long categoriaId;
        private String categoriaNome;
        private BigDecimal orcado;
        private BigDecimal realizado;
        private BigDecimal saldo;
    }
}