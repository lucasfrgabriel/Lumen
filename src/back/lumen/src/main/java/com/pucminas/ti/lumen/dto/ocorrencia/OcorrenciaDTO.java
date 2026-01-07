package com.pucminas.ti.lumen.dto.ocorrencia;

import com.pucminas.ti.lumen.domain.enums.NivelUrgencia;
import com.pucminas.ti.lumen.domain.enums.TipoOcorrencia;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class OcorrenciaDTO {

    @NotNull(message = "O tipo da ocorrência é obrigatório")
    private TipoOcorrencia tipoOcorrencia;

    @NotBlank(message = "A descrição é obrigatória")
    private String descricao;

    @NotNull(message = "O nível de urgência é obrigatório")
    private NivelUrgencia nivelUrgencia;

    private String status;

    @NotNull(message = "O ID da tarefa é obrigatório")
    private Long tarefaId;

    @NotNull(message = "O ID da obra é obrigatório")
    private Long obraId;

    @NotNull(message = "O ID do usuário que reportou é obrigatório")
    private Long reportadoPorId;
}
