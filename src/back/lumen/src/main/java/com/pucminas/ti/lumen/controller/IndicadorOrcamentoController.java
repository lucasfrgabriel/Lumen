package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.dto.indicador.IndicadorOrcamentoDTO;
import com.pucminas.ti.lumen.dto.indicador.IndicadorOrcamentoGeraiDTO;
import com.pucminas.ti.lumen.service.IndicadorOrcamentoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/indicadores/orcamento")
@CrossOrigin(origins = "*")
public class IndicadorOrcamentoController {

    @Autowired
    private IndicadorOrcamentoService indicadorOrcamentoService;

    /**
     * Obtém os indicadores de orçamento para uma obra específica
     * @param obraId ID da obra
     * @return IndicadorOrcamentoDTO com informações de orçamento consumido
     */
    @GetMapping("/obra/{obraId}")
    public ResponseEntity<IndicadorOrcamentoDTO> obterIndicadorPorObra(@PathVariable Long obraId) {
        IndicadorOrcamentoDTO indicador = indicadorOrcamentoService.obterIndicadorPorObra(obraId);
        return ResponseEntity.ok(indicador);
    }

    /**
     * Obtém os indicadores consolidados de todas as obras
     * @return IndicadorOrcamentoGeraiDTO com dados agregados
     */
    @GetMapping("/gerais")
    public ResponseEntity<IndicadorOrcamentoGeraiDTO> obterIndicadoresGerais() {
        IndicadorOrcamentoGeraiDTO indicadores = indicadorOrcamentoService.obterIndicadoresGerais();
        return ResponseEntity.ok(indicadores);
    }
}
