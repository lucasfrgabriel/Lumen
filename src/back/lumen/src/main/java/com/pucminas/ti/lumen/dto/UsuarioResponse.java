package com.pucminas.ti.lumen.dto;

public record UsuarioResponse(
        Long id,
        String nome,
        String documento,
        String email,
        String cargo,
        String empresa_razao_social
) {}
