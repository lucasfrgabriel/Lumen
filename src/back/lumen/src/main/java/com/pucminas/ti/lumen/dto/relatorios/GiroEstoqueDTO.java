package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GiroEstoqueDTO {
    private Long itemId;
    private String itemNome;
    private Double giroEstoque;
    private Double saidasPeriodo;
    private Double estoqueMedio;
}
