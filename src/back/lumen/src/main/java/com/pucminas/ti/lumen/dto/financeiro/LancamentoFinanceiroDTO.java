package com.pucminas.ti.lumen.dto.financeiro;

import com.pucminas.ti.lumen.domain.enums.TipoLancamento;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LancamentoFinanceiroDTO {
    private Long id;
    private Long obraId;
    private String obraNome;
    private Long categoriaCustoId;
    private String categoriaCustoNome;
    private String descricao;
    private BigDecimal valor;
    private String anexoComprovanteUrl;
    private TipoLancamento tipoLancamento;
    private Long usuarioLancamentoId;
    private String usuarioLancamentoNome;
    private LocalDateTime createdAt;
}