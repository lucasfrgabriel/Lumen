package com.pucminas.ti.lumen.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.dto.financeiro.BaixaEstoqueDTO;
import com.pucminas.ti.lumen.dto.financeiro.CategoriasCustoDTO;
import com.pucminas.ti.lumen.dto.financeiro.CriarLancamentoRequest;
import com.pucminas.ti.lumen.dto.financeiro.CriarOrcamentoRequest;
import com.pucminas.ti.lumen.dto.financeiro.ExtratoLancamentosDTO;
import com.pucminas.ti.lumen.dto.financeiro.LancamentoFinanceiroDTO;
import com.pucminas.ti.lumen.dto.financeiro.OrcamentoDTO;
import com.pucminas.ti.lumen.dto.financeiro.RelatorioFinanceiroDTO;
import com.pucminas.ti.lumen.service.CategoriasCustoService;
import com.pucminas.ti.lumen.service.EstoqueService;
import com.pucminas.ti.lumen.service.LancamentosService;
import com.pucminas.ti.lumen.service.OrcamentoService;
import com.pucminas.ti.lumen.service.PdfService;
import com.pucminas.ti.lumen.service.RelatorioFinanceiroService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/financeiro")
@CrossOrigin(origins = "*")
public class FinanceiroController {

    @Autowired
    private OrcamentoService orcamentoService;

    @Autowired
    private LancamentosService lancamentosService;

    @Autowired
    private EstoqueService estoqueService;

    @Autowired
    private RelatorioFinanceiroService relatorioService;

    @Autowired
    private PdfService pdfService;

    @Autowired
    private CategoriasCustoService categoriasCustoService;

    // orçamentos

    @PostMapping("/orcamentos")
    @PreAuthorize("hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<OrcamentoDTO> criarOuAtualizarOrcamento(
            @Valid @RequestBody CriarOrcamentoRequest request,
            Authentication authentication) {
        // Preferir o usuário autenticado, mas permitir fallback para o enviado pelo cliente
        // quando não houver contexto de autenticação (ambiente de desenvolvimento, por exemplo).
        Long usuarioId = extractUserIdFromAuthentication(authentication);
        if (usuarioId != null) {
            request.setResponsavelId(usuarioId);
        }

        OrcamentoDTO orcamento = orcamentoService.criarOuAtualizarOrcamento(request);
        return ResponseEntity.ok(orcamento);
    }

    @GetMapping("/orcamentos/{obraId}")
    @PreAuthorize("hasRole('FINANCEIRO_GESTOR') or hasRole('FINANCEIRO_ANALISTA')")
    public ResponseEntity<OrcamentoDTO> getOrcamentoPorObra(@PathVariable Long obraId) {
        OrcamentoDTO orcamento = orcamentoService.getOrcamentoPorObra(obraId);
        return ResponseEntity.ok(orcamento);
    }

    // lançamentos

    @PostMapping("/lancamentos")
    @PreAuthorize("hasRole('FINANCEIRO_ANALISTA') or hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<LancamentoFinanceiroDTO> criarLancamento(
            @Valid @RequestBody CriarLancamentoRequest request,
            Authentication authentication) {
        
        // extrair id do user do token jwt
        Long usuarioId = extractUserIdFromAuthentication(authentication);
        
        LancamentoFinanceiroDTO lancamento = lancamentosService.lancarCusto(request, usuarioId);
        return ResponseEntity.ok(lancamento);
    }

    @GetMapping("/lancamentos")
    @PreAuthorize("hasRole('FINANCEIRO_ANALISTA') or hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<ExtratoLancamentosDTO> listarLancamentos(
            @RequestParam Long obraId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        ExtratoLancamentosDTO extrato = lancamentosService.listarLancamentos(obraId, pageable);
        return ResponseEntity.ok(extrato);
    }

    @PutMapping("/lancamentos/{id}")
    @PreAuthorize("hasRole('FINANCEIRO_ANALISTA') or hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<LancamentoFinanceiroDTO> atualizarLancamento(
            @PathVariable Long id,
            @Valid @RequestBody CriarLancamentoRequest request,
            Authentication authentication) {
        
        Long usuarioId = extractUserIdFromAuthentication(authentication);
        LancamentoFinanceiroDTO lancamento = lancamentosService.atualizarLancamento(id, request, usuarioId);
        return ResponseEntity.ok(lancamento);
    }

    @DeleteMapping("/lancamentos/{id}")
    @PreAuthorize("hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<Void> deletarLancamento(@PathVariable Long id) {
        lancamentosService.deletarLancamento(id);
        return ResponseEntity.noContent().build();
    }

    // baixa de estoque

    @PostMapping("/estoque/baixa")
    @PreAuthorize("hasRole('FINANCEIRO_ANALISTA') or hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<BaixaEstoqueResponse> registrarBaixaEstoque(
            @Valid @RequestBody BaixaEstoqueDTO request,
            Authentication authentication) {
        
        Long usuarioId = extractUserIdFromAuthentication(authentication);
        Long lancamentoId = estoqueService.registrarBaixa(request, usuarioId);
        
        BaixaEstoqueResponse response = new BaixaEstoqueResponse(lancamentoId, "Baixa registrada com sucesso");
        return ResponseEntity.ok(response);
    }

    // relatórios

    @GetMapping("/relatorio")
    @PreAuthorize("hasRole('FINANCEIRO_ANALISTA') or hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<RelatorioFinanceiroDTO> getRelatorioFinanceiro(@RequestParam Long obraId) {
        RelatorioFinanceiroDTO relatorio = relatorioService.getComparativo(obraId);
        return ResponseEntity.ok(relatorio);
    }

    @GetMapping("/relatorio/pdf")
    @PreAuthorize("hasRole('FINANCEIRO_ANALISTA') or hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<byte[]> exportarRelatorioPDF(@RequestParam Long obraId) {
        try {
            byte[] pdfBytes = pdfService.gerarRelatorioFinanceiroPDF(obraId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "relatorio-financeiro-obra-" + obraId + ".pdf");
            headers.setContentLength(pdfBytes.length);
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // categorias

    @GetMapping("/categorias")
    @PreAuthorize("hasRole('FINANCEIRO_ANALISTA') or hasRole('FINANCEIRO_GESTOR')")
    public ResponseEntity<List<CategoriasCustoDTO>> listarCategorias() {
        List<CategoriasCustoDTO> categorias = categoriasCustoService.listarTodas();
        return ResponseEntity.ok(categorias);
    }

    // helper methods

    private Long extractUserIdFromAuthentication(Authentication authentication) {
        // tem que implementar a extração do id do usuário a partir do token jwt
        if (authentication == null) {
            return 1L;
        }
        // TODO: extrair do principal/claims
        return 1L;
    }

    // response classes

    public static class BaixaEstoqueResponse {
        public Long lancamentoId;
        public String message;

        public BaixaEstoqueResponse(Long lancamentoId, String message) {
            this.lancamentoId = lancamentoId;
            this.message = message;
        }

        // getters e setters
        public Long getLancamentoId() { return lancamentoId; }
        public void setLancamentoId(Long lancamentoId) { this.lancamentoId = lancamentoId; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}