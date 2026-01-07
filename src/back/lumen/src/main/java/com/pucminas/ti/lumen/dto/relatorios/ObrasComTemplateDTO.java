package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ObrasComTemplateDTO {
    private Long totalObras;
    private Long obrasComTemplate;
    private Double percentual;
}
