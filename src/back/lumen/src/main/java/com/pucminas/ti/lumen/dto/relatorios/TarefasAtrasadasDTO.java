package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TarefasAtrasadasDTO {
    private Long totalTarefas;
    private Long tarefasAtrasadas;
    private Double percentual;
}
