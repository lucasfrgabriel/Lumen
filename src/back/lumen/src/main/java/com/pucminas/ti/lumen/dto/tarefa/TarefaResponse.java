package com.pucminas.ti.lumen.dto.tarefa;

import com.pucminas.ti.lumen.domain.enums.StatusTarefa;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TarefaResponse {
    private Long id;
    private String nome;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private StatusTarefa status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Obra info
    private Long obraId;
    private String obraNome;
    
    // Etapa info
    private Long etapaObraId;
    private String etapaObraNome;
    
    // Responsável info
    private Long responsavelId;
    private String responsavelNome;
    private String responsavelCargo;

    private Integer progresso;
}
