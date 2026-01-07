package com.pucminas.ti.lumen.dto.financeiro;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ItemOrcamentoDTO {
    private Long id;
    private Long categoriaCustoId;
    private String categoriaCustoNome;
    private BigDecimal valorOrcado;
}