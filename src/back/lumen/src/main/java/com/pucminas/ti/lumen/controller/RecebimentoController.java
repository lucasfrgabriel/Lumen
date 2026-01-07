package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.dto.recebimento.RecebimentoRequest;
import com.pucminas.ti.lumen.dto.recebimento.RecebimentoResponse;
import com.pucminas.ti.lumen.service.RecebimentoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recebimentos")
@Tag(name = "Recebimentos", description = "Endpoints para gerenciamento de recebimentos de materiais")
public class RecebimentoController {

    @Autowired
    private RecebimentoService recebimentoService;

    @PostMapping
    @Operation(
        summary = "Registrar entrada de materiais",
        description = "Registra a entrada de materiais vinculados a uma Ordem de Compra"
    )
    public ResponseEntity<RecebimentoResponse> registrarEntrada(
        @Valid @RequestBody RecebimentoRequest request
    ) {
        RecebimentoResponse response = recebimentoService.registrarEntrada(request);
        
        if ("error".equals(response.status())) {
            return ResponseEntity.badRequest().body(response);
        }
        
        return ResponseEntity.ok(response);
    }
}