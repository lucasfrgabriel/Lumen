package com.pucminas.ti.lumen.dto.indicador;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IndicadorOrcamentoDTO {
    private Long obraId;
    private String obraNome;
    private BigDecimal valorOrcado;
    private BigDecimal valorRealizado;
    private BigDecimal diferenca;
    private Double percentualConsumido;
    private Double percentualDisponivel;
    private String status; // DENTRO_ORCAMENTO, ALERTA, EXCEDIDO
}