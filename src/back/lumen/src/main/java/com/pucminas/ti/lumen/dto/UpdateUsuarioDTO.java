package com.pucminas.ti.lumen.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUsuarioDTO {
    private String nome;
    private String email;
    private String cargo;
    private Set<Long> roleIds;
    private Boolean ativo;
    private String senha; // Opcional, apenas se for alterar
}
