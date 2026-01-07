package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OcorrenciasPorObraDTO {
    private Long obraId;
    private String obraNome;
    private Long totalOcorrencias;
}
