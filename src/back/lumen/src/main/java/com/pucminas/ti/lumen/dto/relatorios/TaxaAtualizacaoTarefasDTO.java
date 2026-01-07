package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaxaAtualizacaoTarefasDTO {
    private Long totalTarefasAtribuidas;
    private Long tarefasAtualizadas;
    private Double percentual;
}
