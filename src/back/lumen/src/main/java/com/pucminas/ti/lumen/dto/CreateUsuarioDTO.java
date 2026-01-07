package com.pucminas.ti.lumen.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUsuarioDTO {
    private String nome;
    private String email;
    private String senha;
    private String cargo;
    private String tipoDocumento;
    private String documento;
    private Long empresaId;
    private Set<Long> roleIds;
    private Boolean ativo;
}
