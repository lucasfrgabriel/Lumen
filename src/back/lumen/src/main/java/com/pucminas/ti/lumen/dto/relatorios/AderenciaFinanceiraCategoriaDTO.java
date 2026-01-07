package com.pucminas.ti.lumen.dto.relatorios;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AderenciaFinanceiraCategoriaDTO {
    private Long categoriaId;
    private String categoriaNome;
    private BigDecimal valorOrcado;
    private BigDecimal valorRealizado;
    private BigDecimal diferenca; // valor realizado - valor orçado
    private Double percentualAderencia; // (realizado / orçado) * 100
}
