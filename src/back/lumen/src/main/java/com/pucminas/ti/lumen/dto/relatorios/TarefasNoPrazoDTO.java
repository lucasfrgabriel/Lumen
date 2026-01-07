package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TarefasNoPrazoDTO {
    private Long totalTarefas;
    private Long tarefasNoPrazo;
    private Double percentual;
}
