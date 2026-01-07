package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.dto.cronograma.CronogramaDTO;
import com.pucminas.ti.lumen.dto.gantt.GanttChartDTO;
import com.pucminas.ti.lumen.repository.TarefaRepository;
import com.pucminas.ti.lumen.service.CronogramaService;
import com.pucminas.ti.lumen.service.ObraService;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(value = "/api/obras/{obraId}/cronograma")
public class CronogramaController {

    @Autowired
    private ObraService obrasService;

    @Autowired
    private CronogramaService cronogramaService;

    @Autowired
    private TarefaRepository tarefaRepository;

    private static final Logger logger = LoggerFactory.getLogger(CronogramaController.class);

    @GetMapping
    public ResponseEntity<GanttChartDTO> getCronograma(@PathVariable Long obraId) {
        try {
            GanttChartDTO cronograma = cronogramaService.getCronograma(obraId);
            return ResponseEntity.ok(cronograma);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping
    public ResponseEntity<Void> atualizarCronograma(@PathVariable Long obraId, @Valid @RequestBody CronogramaDTO request) {
        try{
            cronogramaService.processarAtualizacao(obraId, request);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error updating progresso", e);
            return ResponseEntity.status(400).build();
        }
    }

}
