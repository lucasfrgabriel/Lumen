package com.pucminas.ti.lumen.dto.ocorrencia;

import com.pucminas.ti.lumen.domain.enums.NivelUrgencia;
import com.pucminas.ti.lumen.domain.enums.TipoOcorrencia;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OcorrenciaResponse {

    private Long id;
    private TipoOcorrencia tipoOcorrencia;
    private String descricao;
    private NivelUrgencia nivelUrgencia;
    private String status;

    private Long tarefaId;
    private Long obraId;
    private Long reportadoPorId;
}
