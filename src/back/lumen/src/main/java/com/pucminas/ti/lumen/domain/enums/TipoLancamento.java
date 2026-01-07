package com.pucminas.ti.lumen.domain.enums;

public enum TipoLancamento {
    CUSTO_DIRETO("Custo direto"),
    BAIXA_ESTOQUE("Baixa estoque");

    private final String descricao;

    TipoLancamento(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}