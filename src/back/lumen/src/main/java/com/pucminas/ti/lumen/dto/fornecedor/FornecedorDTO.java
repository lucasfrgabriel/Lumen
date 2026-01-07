package com.pucminas.ti.lumen.dto.fornecedor;

import jakarta.validation.constraints.NotBlank;
import org.hibernate.validator.constraints.br.CNPJ;

public record FornecedorDTO(
        @NotBlank(message = "O nome fantasia é obrigatório")
        String nomeFantasia,

        @NotBlank(message = "A razão social é obrigatória")
        String razaoSocial,

        @NotBlank(message = "O CNPJ é obrigatório")
        @CNPJ(message = "O CNPJ fornecido é inválido")
        String cnpj
) {
}
