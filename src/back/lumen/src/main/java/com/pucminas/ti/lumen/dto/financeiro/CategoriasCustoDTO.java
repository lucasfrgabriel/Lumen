package com.pucminas.ti.lumen.dto.financeiro;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoriasCustoDTO {
    private Long id;
    private String nome;
    private String descricao;
}