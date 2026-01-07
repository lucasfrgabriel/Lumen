package com.pucminas.ti.lumen.dto.tarefa;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class CriarTarefaDTO extends BaseTarefaDTO {

    @NotBlank(message = "O ID temporário do front-end é obrigatório para novas tarefas.")
    private String frontEndId;

    @NotBlank(message = "O nome da tarefa é obrigatório.")
    @Override
    public String getNome() { return super.getNome(); }

    @NotNull(message = "A data de início é obrigatória.")
    @Override
    public LocalDate getDataInicio() { return super.getDataInicio(); }

    @NotNull(message = "O ID da etapa da obra é obrigatório.")
    @Override
    public Long getEtapaObraId() { return super.getEtapaObraId(); }

    @NotNull(message = "O ID do responsável é obrigatório.")
    @Override
    public Long getResponsavelId() { return super.getResponsavelId(); }
}