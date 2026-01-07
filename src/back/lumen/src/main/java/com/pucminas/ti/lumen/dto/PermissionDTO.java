package com.pucminas.ti.lumen.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PermissionDTO {
    private Long id;
    private String codigo;
    private String nome;
    private String descricao;
    private String grupo;
}
