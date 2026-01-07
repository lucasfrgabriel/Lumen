package com.pucminas.ti.lumen.dto.obra;

import com.pucminas.ti.lumen.domain.enums.StatusObra;
import com.pucminas.ti.lumen.domain.enums.TipoObra;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ObraDTO {
    private Long id;
    private String nome;
    private Long clienteId;
    private String clienteNome;
    private TipoObra tipoObra;
    private StatusObra statusObra;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}