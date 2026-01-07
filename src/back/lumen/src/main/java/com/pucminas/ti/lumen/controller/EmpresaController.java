package com.pucminas.ti.lumen.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.dto.empresa.CreateEmpresaRequest;
import com.pucminas.ti.lumen.dto.empresa.EmpresaResponse;
import com.pucminas.ti.lumen.service.EmpresaService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/empresas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Empresas", description = "Endpoints para gerenciamento de empresas")
public class EmpresaController {
    
    private final EmpresaService empresaService;
    
    @GetMapping
    @Operation(summary = "Listar todas as empresas")
    public ResponseEntity<List<EmpresaResponse>> getAllEmpresas() {
        List<EmpresaResponse> response = empresaService.getAllEmpresas();
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/create")
    @Operation(summary = "Criar nova empresa")
    public ResponseEntity<EmpresaResponse> createEmpresa(@Valid @RequestBody CreateEmpresaRequest request) {
        EmpresaResponse response = empresaService.createEmpresa(request);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Buscar empresa por ID")
    public ResponseEntity<EmpresaResponse> getEmpresaById(@PathVariable Long id) {
        EmpresaResponse response = empresaService.getEmpresaById(id);
        return ResponseEntity.ok(response);
    }
}
