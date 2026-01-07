package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdensCompraEntreguesDTO {
    private Long totalOrdensRecebidas;
    private Long ordensEntreguesNoPrazo;
    private Double percentual;
}
