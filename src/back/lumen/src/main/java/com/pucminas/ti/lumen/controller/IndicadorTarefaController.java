package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.dto.indicador.IndicadorPercentualTarefasDTO;
import com.pucminas.ti.lumen.service.IndicadorTarefaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/indicadores")
@Tag(name = "Indicadores", description = "Endpoints para indicadores de desempenho")
public class IndicadorTarefaController {

    @Autowired
    private IndicadorTarefaService indicadorTarefaService;

    @GetMapping("/tarefas/obra/{obraId}")
    @Operation(
        summary = "Obter indicadores de tarefas para uma obra",
        description = "Retorna os indicadores de percentual de tarefas concluídas, no prazo e atrasadas para uma obra específica"
    )
    public ResponseEntity<IndicadorPercentualTarefasDTO> obterIndicadoresPorObra(
        @PathVariable Long obraId
    ) {
        try {
            IndicadorPercentualTarefasDTO indicadores = indicadorTarefaService.obterIndicadoresPorObra(obraId);
            return ResponseEntity.ok(indicadores);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/tarefas/gerais")
    @Operation(
        summary = "Obter indicadores gerais de tarefas",
        description = "Retorna os indicadores consolidados de todas as tarefas do sistema"
    )
    public ResponseEntity<IndicadorPercentualTarefasDTO> obterIndicadoresGerais() {
        IndicadorPercentualTarefasDTO indicadores = indicadorTarefaService.obterIndicadoresGerais();
        return ResponseEntity.ok(indicadores);
    }
}