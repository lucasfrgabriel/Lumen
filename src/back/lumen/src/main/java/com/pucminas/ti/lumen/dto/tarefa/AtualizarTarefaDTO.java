package com.pucminas.ti.lumen.dto.tarefa;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class AtualizarTarefaDTO extends BaseTarefaDTO {

    @NotNull(message = "O ID da tarefa a ser atualizada é obrigatório.")
    private Long id;
}