package com.pucminas.ti.lumen.dto.indicador;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IndicadorOrcamentoGeraiDTO {
    private BigDecimal valorTotalOrcado;
    private BigDecimal valorTotalRealizado;
    private BigDecimal diferenca;
    private Double percentualConsumido;
    private Double percentualDisponivel;
    private Integer totalObras;
    private Integer obrasComAlerta;
    private Integer obrasExcedidas;
    private List<IndicadorOrcamentoDTO> obrasPorStatus;
}