package com.pucminas.ti.lumen.controller.logistica;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.dto.logistica.RegistrarEntradaDTO;
import com.pucminas.ti.lumen.dto.logistica.RegistrarEntradaResponse;
import com.pucminas.ti.lumen.service.Logistica.RecebimentoLogisticaService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/logistica/recebimentos")
@Tag(name = "Logística - Recebimentos")
public class RecebimentosController {

    private final RecebimentoLogisticaService service;

    public RecebimentosController(RecebimentoLogisticaService service) {
        this.service = service;
    }

    @PostMapping
    @Operation(summary = "Registrar entrada (recebimento) de materiais de uma Ordem de Compra")
    public ResponseEntity<RegistrarEntradaResponse> registrar(@Valid @RequestBody RegistrarEntradaDTO dto) {
        var response = service.registrar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
