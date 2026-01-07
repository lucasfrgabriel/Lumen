package com.pucminas.ti.lumen.dto;

import java.time.LocalDateTime;
import java.util.Set;

import com.pucminas.ti.lumen.domain.enums.TipoDocumento;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioDTO {
    private Long id;
    private String nome;
    private String email;
    private String documento;
    private TipoDocumento tipoDocumento;
    private Long roleId;
    private String roleName;
    private Long empresaId;
    private Boolean ativo;
    private Set<String> permissions; // Permissões (rotas do sistema)
    private LocalDateTime createdAt;
}
