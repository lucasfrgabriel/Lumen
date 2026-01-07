package com.pucminas.ti.lumen.controller.logistica;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.domain.OrdemCompra;
import com.pucminas.ti.lumen.dto.logistica.CreateMultiOrdemCompraDTO;
import com.pucminas.ti.lumen.dto.logistica.ItemFornecedorPrecoDTO;
import com.pucminas.ti.lumen.dto.logistica.ItemPrecoDTO;
import com.pucminas.ti.lumen.dto.logistica.UpdateOrdemCompraDTO;
import com.pucminas.ti.lumen.service.Logistica.OrdemCompraService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/logistica/ordens-compra")
@Tag(name = "Logística - Ordens de Compra")
public class OrdensCompraController {

    private final OrdemCompraService service;

    public OrdensCompraController(OrdemCompraService service) {
        this.service = service;
    }

    @Operation(summary = "Cria uma nova Ordem de Compra a partir de uma Requisição e Fornecedor")
    @PostMapping
    public ResponseEntity<OrdemCompra> criar(@RequestParam Long requisicaoId,
                                             @RequestParam Long fornecedorId,
                                             @RequestParam LocalDateTime dataPrevistaEntrega,
                                             @RequestParam(required = false) String observacoes) {
        OrdemCompra oc = service.criar(requisicaoId, fornecedorId, dataPrevistaEntrega, observacoes);
        return ResponseEntity.status(HttpStatus.CREATED).body(oc);
    }

    @Operation(summary = "Cria uma nova Ordem de Compra com múltiplos fornecedores")
    @PostMapping("/multi")
    public ResponseEntity<OrdemCompra> criarMulti(@RequestBody CreateMultiOrdemCompraDTO dto) {
        OrdemCompra oc = service.criarMulti(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(oc);
    }

    @Operation(summary = "Lista todas as Ordens de Compra")
    @GetMapping
    public ResponseEntity<List<OrdemCompra>> listar() {
        return ResponseEntity.ok(service.listar());
    }

    @Operation(summary = "Busca uma Ordem de Compra por ID")
    @GetMapping("/{id}")
    public ResponseEntity<OrdemCompra> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscar(id));
    }

    @Operation(summary = "Atualiza campos de uma Ordem de Compra")
    @PatchMapping("/{id}")
    public ResponseEntity<OrdemCompra> atualizar(@PathVariable Long id,
                                                 @Valid @RequestBody UpdateOrdemCompraDTO dto) {
        return ResponseEntity.ok(service.atualizar(id, dto));
    }

    @Operation(summary = "Atualiza preços dos itens da Ordem de Compra")
    @PatchMapping("/{id}/precos")
    public ResponseEntity<OrdemCompra> atualizarPrecos(@PathVariable Long id,
                                                       @RequestBody List<ItemPrecoDTO> itens) {
        return ResponseEntity.ok(service.atualizarPrecos(id, itens));
    }

    @Operation(summary = "Atualiza fornecedor e preço dos itens da Ordem de Compra")
    @PatchMapping("/{id}/itens-fornecedor-preco")
    public ResponseEntity<OrdemCompra> atualizarItensFornecedorPreco(@PathVariable Long id,
                                                                     @RequestBody List<ItemFornecedorPrecoDTO> itens) {
        return ResponseEntity.ok(service.atualizarItensFornecedorPreco(id, itens));
    }

    @Operation(summary = "Anexa um documento à Ordem de Compra")
    @PostMapping("/{id}/anexo")
    public ResponseEntity<OrdemCompra> anexar(@PathVariable Long id, @RequestParam String url) {
        return ResponseEntity.ok(service.anexar(id, url));
    }
}
