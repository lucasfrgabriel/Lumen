package com.pucminas.ti.lumen.dto.financeiro;

import com.pucminas.ti.lumen.domain.enums.TipoLancamento;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CriarLancamentoRequest {
    
    @NotNull(message = "Obra é obrigatória")
    private Long obraId;
    
    @NotNull(message = "Categoria de custo é obrigatória")
    private Long categoriaCustoId;
    
    @NotBlank(message = "Descrição é obrigatória")
    @Size(max = 255, message = "Descrição deve ter no máximo 255 caracteres")
    private String descricao;
    
    @NotNull(message = "Valor é obrigatório")
    @Positive(message = "Valor deve ser positivo")
    private BigDecimal valor;
    
    private String anexoComprovanteUrl;
    
    private TipoLancamento tipoLancamento = TipoLancamento.CUSTO_DIRETO;
}