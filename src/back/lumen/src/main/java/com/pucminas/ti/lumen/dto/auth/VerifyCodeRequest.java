package com.pucminas.ti.lumen.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VerifyCodeRequest {
    
    @NotBlank(message = "Código de verificação é obrigatório")
    @Size(min = 6, max = 6, message = "Código de verificação deve ter 6 dígitos")
    private String codigo;
}
