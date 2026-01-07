package com.pucminas.ti.lumen.dto.relatorios;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PercentualOrcamentoDTO {
    private Long obraId;
    private String obraNome;
    private BigDecimal valorOrcado;
    private BigDecimal valorRealizado;
    private Double percentualConsumido;
}
