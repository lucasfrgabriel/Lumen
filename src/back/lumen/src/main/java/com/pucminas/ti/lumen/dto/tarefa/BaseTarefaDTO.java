package com.pucminas.ti.lumen.dto.tarefa;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BaseTarefaDTO {

    private String nome;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private Long etapaObraId;
    private Long responsavelId;
    private List<Long> dependenciasIds;
}
