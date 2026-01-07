package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IndicadorDTO {
    private String nome;
    private String descricao;
    private Double valor;
    private String unidade; // "percentual", "dias", "quantidade", etc
    private String metaDescricao; // descrição da meta esperada
}
