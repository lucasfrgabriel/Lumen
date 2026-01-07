package com.pucminas.ti.lumen.dto.financeiro;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrcamentoDTO {
    private Long id;
    private Long obraId;
    private String obraNome;
    private Long responsavelId;
    private String responsavelNome;
    private LocalDate dataOrcamento;
    private List<ItemOrcamentoDTO> itens;
    private BigDecimal valorTotalOrcado;
}