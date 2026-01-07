package com.pucminas.ti.lumen.dto.fornecedor;

import java.time.LocalDateTime;

public record FornecedorResponse(
        Long id,
        String nomeFantasia,
        String razaoSocial,
        String cnpj,
        LocalDateTime createdAt
) {
}
