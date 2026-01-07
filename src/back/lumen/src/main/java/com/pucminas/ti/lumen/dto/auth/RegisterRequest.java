package com.pucminas.ti.lumen.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {
    
    @NotBlank(message = "Nome é obrigatório")
    private String nome;
    
    @NotBlank(message = "Email é obrigatório")
    @Email(message = "Email inválido")
    private String email;
    
    @NotBlank(message = "Senha é obrigatória")
    @Size(min = 6, message = "Senha deve ter no mínimo 6 caracteres")
    private String senha;
    
    @NotBlank(message = "Cargo é obrigatório")
    private String cargo;
    
    @NotBlank(message = "Tipo de documento é obrigatório")
    private String tipoDocumento;
    
    @NotBlank(message = "Documento é obrigatório")
    private String documento;
    
    @NotNull(message = "ID da empresa é obrigatório")
    private Long companyId;
}
