package com.pucminas.ti.lumen.dto.financeiro;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExtratoLancamentosDTO {
    private List<LancamentoFinanceiroDTO> items;
    private long total;
    private int page;
    private int size;
    private int totalPages;
}