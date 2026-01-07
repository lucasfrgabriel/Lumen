package com.pucminas.ti.lumen.dto;

import java.util.Set;

import com.pucminas.ti.lumen.domain.enums.TipoDocumento;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUpdateUsuarioDTO {
    
    @NotBlank(message = "Nome completo é obrigatório")
    private String nome;
    
    @NotBlank(message = "CPF é obrigatório")
    private String documento;
    
    @NotBlank(message = "E-mail é obrigatório")
    @Email(message = "E-mail inválido")
    private String email;
    
    @NotNull(message = "Cargo é obrigatório")
    private Long roleId;
    
    @NotNull(message = "Empresa é obrigatória")
    private Long empresaId;
    
    private String senha; // Opcional para atualização
    
    @NotNull(message = "Tipo de documento é obrigatório")
    private TipoDocumento tipoDocumento;
    
    private Set<String> permissions; // Permissões (rotas do sistema)
    
    private Boolean ativo;
}
