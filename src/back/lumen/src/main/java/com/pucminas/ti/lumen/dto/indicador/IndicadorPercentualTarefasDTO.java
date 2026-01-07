package com.pucminas.ti.lumen.dto.indicador;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IndicadorPercentualTarefasDTO {
    private Long totalTarefas;
    private Long tarefasConcluidas;
    private Long tarefasNoPrazo;
    private Long tarefasAtrasadas;
    private Double percentualConclusao;
    private Double percentualNoPrazo;
    private Double percentualAtraso;
    private Long obraId;
    private String obraNome;
}