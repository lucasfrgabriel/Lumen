package com.pucminas.ti.lumen.dto.relatorio;

import java.math.BigDecimal;

public record DashboardResponse(
        Double progressoFisico,
        Double progressoFinanceiro,
        BigDecimal totalGasto,
        BigDecimal totalOrcado
) {
}
