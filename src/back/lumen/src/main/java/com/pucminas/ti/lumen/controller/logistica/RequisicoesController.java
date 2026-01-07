package com.pucminas.ti.lumen.controller.logistica;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.domain.RequisicaoCompra;
import com.pucminas.ti.lumen.dto.logistica.CreateRequisicaoCompraDTO;
import com.pucminas.ti.lumen.service.Logistica.RequisicaoCompraService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/logistica/requisicoes")
@Tag(name = "Logística - Requisições de Compra")
public class RequisicoesController {

    private final RequisicaoCompraService service;

    public RequisicoesController(RequisicaoCompraService service) {
        this.service = service;
    }

    @Operation(summary = "Cria uma nova Requisição de Compra")
    @PostMapping
    public ResponseEntity<RequisicaoCompra> criar(@RequestParam Long solicitanteId,
                                                  @Valid @RequestBody CreateRequisicaoCompraDTO dto) {
        RequisicaoCompra r = service.criar(solicitanteId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(r);
    }

    @Operation(summary = "Lista todas as Requisições de Compra")
    @GetMapping
    public ResponseEntity<List<RequisicaoCompra>> listar() {
        return ResponseEntity.ok(service.listar());
    }

    @Operation(summary = "Lista Requisições Aprovadas sem Ordem de Compra")
    @GetMapping("/aprovadas-sem-ordem")
    public ResponseEntity<List<RequisicaoCompra>> listarAprovadasSemOrdem() {
        return ResponseEntity.ok(service.listarAprovadasSemOrdem());
    }

    @Operation(summary = "Busca uma Requisição de Compra por ID")
    @GetMapping("/{id}")
    public ResponseEntity<RequisicaoCompra> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscar(id));
    }

    @Operation(summary = "Aprova uma Requisição de Compra pendente")
    @PostMapping("/{id}/aprovar")
    public ResponseEntity<RequisicaoCompra> aprovar(@PathVariable Long id) {
        return ResponseEntity.ok(service.aprovar(id));
    }

    @Operation(summary = "Rejeita uma Requisição de Compra pendente")
    @PostMapping("/{id}/rejeitar")
    public ResponseEntity<RequisicaoCompra> rejeitar(@PathVariable Long id) {
        return ResponseEntity.ok(service.rejeitar(id));
    }
}
