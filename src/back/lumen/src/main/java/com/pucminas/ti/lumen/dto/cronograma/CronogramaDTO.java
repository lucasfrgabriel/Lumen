package com.pucminas.ti.lumen.dto.cronograma;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.pucminas.ti.lumen.dto.tarefa.AtualizarTarefaDTO;
import com.pucminas.ti.lumen.dto.tarefa.CriarTarefaDTO;
import jakarta.validation.Valid;
import lombok.Data;

import java.util.List;

@Data
public class CronogramaDTO {

    @JsonProperty("tarefas_a_criar")
    @Valid
    private List<CriarTarefaDTO> tarefasACriar;

    @JsonProperty("tarefas_a_atualizar")
    @Valid
    private List<AtualizarTarefaDTO> tarefasAAtualizar;

    @JsonProperty("tarefas_a_remover_ids")
    private List<Long> tarefasARemoverIds;
}
