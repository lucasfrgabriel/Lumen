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

import com.pucminas.ti.lumen.domain.Estoque.Item;
import com.pucminas.ti.lumen.domain.Estoque.MovimentacaoEstoque;
import com.pucminas.ti.lumen.dto.logistica.AjustarEstoqueDTO;
import com.pucminas.ti.lumen.dto.logistica.TransferirMaterialDTO;
import com.pucminas.ti.lumen.service.Logistica.LogisticaEstoqueService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/logistica/inventario")
@Tag(name = "Logística - Inventário")
public class InventarioController {

    private final LogisticaEstoqueService estoqueService;

    public InventarioController(LogisticaEstoqueService estoqueService) {
        this.estoqueService = estoqueService;
    }

    @Operation(summary = "Lista itens de estoque, opcionalmente filtrando por nome")
    @GetMapping("/itens")
    public ResponseEntity<List<Item>> listar(@RequestParam(required = false) String nome) {
        return ResponseEntity.ok(estoqueService.listarItens(nome));
    }

    @Operation(summary = "Cria um novo item no estoque")
    @PostMapping("/itens")
    public ResponseEntity<Item> criarItem(@Valid @RequestBody Item item) {
        Item novoItem = estoqueService.criarItem(item);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoItem);
    }

    @Operation(summary = "Lista itens com estoque baixo (<= 0)")
    @GetMapping("/itens/baixo-estoque")
    public ResponseEntity<List<Item>> baixoEstoque() {
        return ResponseEntity.ok(estoqueService.listarItensEstoqueBaixo());
    }

    @Operation(summary = "Histórico de movimentações de um item")
    @GetMapping("/itens/{itemId}/movimentacoes")
    public ResponseEntity<List<MovimentacaoEstoque>> historico(@PathVariable Long itemId) {
        return ResponseEntity.ok(estoqueService.historico(itemId));
    }

    @Operation(summary = "Ajusta estoque de um item")
    @PostMapping("/ajustes")
    public ResponseEntity<MovimentacaoEstoque> ajustar(@Valid @RequestBody AjustarEstoqueDTO dto) {
        MovimentacaoEstoque mov = estoqueService.ajustar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(mov);
    }

    @Operation(summary = "Transfere quantidade de um item para uma obra")
    @PostMapping("/transferencias")
    public ResponseEntity<MovimentacaoEstoque> transferir(@Valid @RequestBody TransferirMaterialDTO dto) {
        MovimentacaoEstoque mov = estoqueService.transferir(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(mov);
    }
}
