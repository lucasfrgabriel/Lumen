package com.pucminas.ti.lumen.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.dto.relatorios.AderenciaFinanceiraCategoriaDTO;
import com.pucminas.ti.lumen.dto.relatorios.GiroEstoqueDTO;
import com.pucminas.ti.lumen.dto.relatorios.ObrasComTemplateDTO;
import com.pucminas.ti.lumen.dto.relatorios.OcorrenciasPorObraDTO;
import com.pucminas.ti.lumen.dto.relatorios.OrdensCompraEntreguesDTO;
import com.pucminas.ti.lumen.dto.relatorios.PercentualOrcamentoDTO;
import com.pucminas.ti.lumen.dto.relatorios.ResumoGeralDTO;
import com.pucminas.ti.lumen.dto.relatorios.TarefasAtrasadasDTO;
import com.pucminas.ti.lumen.dto.relatorios.TarefasNoPrazoDTO;
import com.pucminas.ti.lumen.dto.relatorios.TaxaAtualizacaoTarefasDTO;
import com.pucminas.ti.lumen.dto.relatorios.TempoAtendimentoRCDTO;
import com.pucminas.ti.lumen.service.RelatoriosService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/relatorios")
@RequiredArgsConstructor
@Tag(name = "Relatórios", description = "Endpoints para indicadores de desempenho")
public class RelatoriosController {

    private final RelatoriosService relatoriosService;

    @GetMapping("/tarefas-no-prazo")
    @Operation(summary = "Calcular percentual de tarefas concluídas no prazo")
    public ResponseEntity<TarefasNoPrazoDTO> getTarefasNoPrazo(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularTarefasNoPrazo(obraId));
    }

    @GetMapping("/tarefas-atrasadas")
    @Operation(summary = "Calcular índice de atrasos no cronograma")
    public ResponseEntity<TarefasAtrasadasDTO> getTarefasAtrasadas(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularTarefasAtrasadas(obraId));
    }

    @GetMapping("/obras-com-template")
    @Operation(summary = "Calcular percentual de obras criadas com template")
    public ResponseEntity<ObrasComTemplateDTO> getObrasComTemplate() {
        return ResponseEntity.ok(relatoriosService.calcularObrasComTemplate());
    }

    @GetMapping("/taxa-atualizacao-tarefas")
    @Operation(summary = "Calcular taxa de atualização de tarefas em campo")
    public ResponseEntity<TaxaAtualizacaoTarefasDTO> getTaxaAtualizacaoTarefas(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularTaxaAtualizacaoTarefas(obraId));
    }

    @GetMapping("/ocorrencias-por-obra")
    @Operation(summary = "Calcular índice de ocorrências por obra")
    public ResponseEntity<List<OcorrenciasPorObraDTO>> getOcorrenciasPorObra(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularOcorrenciasPorObra(obraId));
    }

    @GetMapping("/tempo-atendimento-rc")
    @Operation(summary = "Calcular tempo médio de atendimento de requisições de compra")
    public ResponseEntity<TempoAtendimentoRCDTO> getTempoAtendimentoRC(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularTempoMedioAtendimentoRC(obraId));
    }

    @GetMapping("/ordens-entregues-prazo")
    @Operation(summary = "Calcular percentual de ordens de compra entregues no prazo")
    public ResponseEntity<OrdensCompraEntreguesDTO> getOrdensEntreguesPrazo(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularOrdensCompraEntregues(obraId));
    }

    @GetMapping("/giro-estoque")
    @Operation(summary = "Calcular giro de estoque por item")
    public ResponseEntity<List<GiroEstoqueDTO>> getGiroEstoque(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularGiroEstoque(dataInicio, dataFim, obraId));
    }

    @GetMapping("/percentual-orcamento")
    @Operation(summary = "Calcular percentual do orçamento consumido")
    public ResponseEntity<List<PercentualOrcamentoDTO>> getPercentualOrcamento(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularPercentualOrcamento(obraId));
    }

    @GetMapping("/aderencia-financeira-categoria")
    @Operation(summary = "Calcular aderência financeira por categoria de custo")
    public ResponseEntity<List<AderenciaFinanceiraCategoriaDTO>> getAderenciaFinanceiraCategoria(
            @RequestParam(required = false) Long obraId) {
        return ResponseEntity.ok(relatoriosService.calcularAderenciaFinanceiraCategoria(obraId));
    }

    @GetMapping("/resumo-geral")
    @Operation(summary = "Obter resumo geral de todos os indicadores")
    public ResponseEntity<ResumoGeralDTO> getResumoGeral(
            @RequestParam(required = false) Long obraId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim) {
        ResumoGeralDTO resumo = new ResumoGeralDTO();
        
        try {
            // Define intervalo padrão se não fornecido
            LocalDate fim = (dataFim != null) ? dataFim : LocalDate.now();
            LocalDate inicio = (dataInicio != null) ? dataInicio : fim.minusDays(30);
            
            // Usa métodos com filtro de período quando dataInicio e dataFim são fornecidos
            if (dataInicio != null && dataFim != null) {
                resumo.setTarefasNoPrazo(relatoriosService.calcularTarefasNoPrazo(obraId, inicio, fim));
                resumo.setTarefasAtrasadas(relatoriosService.calcularTarefasAtrasadas(obraId, inicio, fim));
                resumo.setTaxaAtualizacaoTarefas(relatoriosService.calcularTaxaAtualizacaoTarefas(obraId, inicio, fim));
                resumo.setOcorrenciasPorObra(relatoriosService.calcularOcorrenciasPorObra(obraId, inicio, fim));
            } else {
                // Usa métodos sem filtro (todos os dados históricos)
                resumo.setTarefasNoPrazo(relatoriosService.calcularTarefasNoPrazo(obraId));
                resumo.setTarefasAtrasadas(relatoriosService.calcularTarefasAtrasadas(obraId));
                resumo.setTaxaAtualizacaoTarefas(relatoriosService.calcularTaxaAtualizacaoTarefas(obraId));
                resumo.setOcorrenciasPorObra(relatoriosService.calcularOcorrenciasPorObra(obraId));
            }
            
            // Estes indicadores não dependem de período
            resumo.setObrasComTemplate(relatoriosService.calcularObrasComTemplate());
            resumo.setTempoAtendimentoRC(relatoriosService.calcularTempoMedioAtendimentoRC(obraId));
            resumo.setOrdensEntreguesPrazo(relatoriosService.calcularOrdensCompraEntregues(obraId));
            
            // Giro de estoque sempre usa intervalo
            resumo.setGiroEstoque(relatoriosService.calcularGiroEstoque(inicio, fim, obraId));
            
            // Indicadores financeiros não dependem de período
            resumo.setPercentualOrcamento(relatoriosService.calcularPercentualOrcamento(obraId));
            resumo.setAderenciaFinanceiraCategoria(relatoriosService.calcularAderenciaFinanceiraCategoria(obraId));
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar resumo geral para obraId: " + obraId, e);
        }
        
        return ResponseEntity.ok(resumo);
    }
}
