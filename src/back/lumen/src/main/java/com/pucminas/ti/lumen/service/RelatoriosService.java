package com.pucminas.ti.lumen.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.pucminas.ti.lumen.dto.relatorios.AderenciaFinanceiraCategoriaDTO;
import com.pucminas.ti.lumen.dto.relatorios.GiroEstoqueDTO;
import com.pucminas.ti.lumen.dto.relatorios.ObrasComTemplateDTO;
import com.pucminas.ti.lumen.dto.relatorios.OcorrenciasPorObraDTO;
import com.pucminas.ti.lumen.dto.relatorios.OrdensCompraEntreguesDTO;
import com.pucminas.ti.lumen.dto.relatorios.PercentualOrcamentoDTO;
import com.pucminas.ti.lumen.dto.relatorios.TarefasAtrasadasDTO;
import com.pucminas.ti.lumen.dto.relatorios.TarefasNoPrazoDTO;
import com.pucminas.ti.lumen.dto.relatorios.TaxaAtualizacaoTarefasDTO;
import com.pucminas.ti.lumen.dto.relatorios.TempoAtendimentoRCDTO;
import com.pucminas.ti.lumen.repository.CategoriaCustoRepository;
import com.pucminas.ti.lumen.repository.ItensOrcamentoRepository;
import com.pucminas.ti.lumen.repository.ItensRepository;
import com.pucminas.ti.lumen.repository.LancamentosFinanceirosRepository;
import com.pucminas.ti.lumen.repository.MovimentacoesEstoqueRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.OcorrenciaRepository;
import com.pucminas.ti.lumen.repository.OrcamentosRepository;
import com.pucminas.ti.lumen.repository.OrdemCompraRepository;
import com.pucminas.ti.lumen.repository.RequisicaoCompraRepository;
import com.pucminas.ti.lumen.repository.TarefaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RelatoriosService {

    private final TarefaRepository tarefaRepository;
    private final ObraRepository obraRepository;
    private final OcorrenciaRepository ocorrenciaRepository;
    private final RequisicaoCompraRepository requisicaoCompraRepository;
    private final OrdemCompraRepository ordemCompraRepository;
    private final MovimentacoesEstoqueRepository movimentacoesEstoqueRepository;
    private final ItensRepository itensRepository;
    private final OrcamentosRepository orcamentosRepository;
    private final ItensOrcamentoRepository itensOrcamentoRepository;
    private final LancamentosFinanceirosRepository lancamentosFinanceirosRepository;
    private final CategoriaCustoRepository categoriaCustoRepository;

    /**
     * Calcula o percentual de tarefas concluídas no prazo
     */
    public TarefasNoPrazoDTO calcularTarefasNoPrazo(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = tarefaRepository.findTarefasNoPrazoPorObra(obraId);
        } else {
            resultado = tarefaRepository.findTarefasNoPrazoGeral();
        }

        if (resultado.isEmpty()) {
            return new TarefasNoPrazoDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long total = ((Number) row[0]).longValue();
        Long noPrazo = ((Number) row[1]).longValue();
        Double percentual = total > 0 ? (noPrazo * 100.0) / total : 0.0;

        return new TarefasNoPrazoDTO(total, noPrazo, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula o percentual de tarefas concluídas no prazo com filtro de período
     */
    public TarefasNoPrazoDTO calcularTarefasNoPrazo(Long obraId, LocalDate dataInicio, LocalDate dataFim) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = tarefaRepository.findTarefasNoPrazoPorObraPeriodo(obraId, dataInicio, dataFim);
        } else {
            resultado = tarefaRepository.findTarefasNoPrazoGeralPeriodo(dataInicio, dataFim);
        }

        if (resultado.isEmpty()) {
            return new TarefasNoPrazoDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long total = ((Number) row[0]).longValue();
        Long noPrazo = ((Number) row[1]).longValue();
        Double percentual = total > 0 ? (noPrazo * 100.0) / total : 0.0;

        return new TarefasNoPrazoDTO(total, noPrazo, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula o índice de atrasos no cronograma
     */
    public TarefasAtrasadasDTO calcularTarefasAtrasadas(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = tarefaRepository.findTarefasAtrasadasPorObra(obraId);
        } else {
            resultado = tarefaRepository.findTarefasAtrasadasGeral();
        }

        if (resultado.isEmpty()) {
            return new TarefasAtrasadasDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long total = ((Number) row[0]).longValue();
        Long atrasadas = ((Number) row[1]).longValue();
        Double percentual = total > 0 ? (atrasadas * 100.0) / total : 0.0;

        return new TarefasAtrasadasDTO(total, atrasadas, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula o índice de atrasos no cronograma com filtro de período
     */
    public TarefasAtrasadasDTO calcularTarefasAtrasadas(Long obraId, LocalDate dataInicio, LocalDate dataFim) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = tarefaRepository.findTarefasAtrasadasPorObraPeriodo(obraId, dataInicio, dataFim);
        } else {
            resultado = tarefaRepository.findTarefasAtrasadasGeralPeriodo(dataInicio, dataFim);
        }

        if (resultado.isEmpty()) {
            return new TarefasAtrasadasDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long total = ((Number) row[0]).longValue();
        Long atrasadas = ((Number) row[1]).longValue();
        Double percentual = total > 0 ? (atrasadas * 100.0) / total : 0.0;

        return new TarefasAtrasadasDTO(total, atrasadas, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula o percentual de obras criadas com template
     */
    public ObrasComTemplateDTO calcularObrasComTemplate() {
        List<Object[]> resultado = obraRepository.findObrasComTemplate();

        if (resultado.isEmpty()) {
            return new ObrasComTemplateDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long total = ((Number) row[0]).longValue();
        Long comTemplate = ((Number) row[1]).longValue();
        Double percentual = total > 0 ? (comTemplate * 100.0) / total : 0.0;

        return new ObrasComTemplateDTO(total, comTemplate, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula a taxa de atualização de tarefas em campo
     */
    public TaxaAtualizacaoTarefasDTO calcularTaxaAtualizacaoTarefas(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = tarefaRepository.findTaxaAtualizacaoTarefasPorObra(obraId);
        } else {
            resultado = tarefaRepository.findTaxaAtualizacaoTarefas();
        }

        if (resultado.isEmpty()) {
            return new TaxaAtualizacaoTarefasDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long totalAtribuidas = ((Number) row[0]).longValue();
        Long atualizadas = ((Number) row[1]).longValue();
        Double percentual = totalAtribuidas > 0 ? (atualizadas * 100.0) / totalAtribuidas : 0.0;

        return new TaxaAtualizacaoTarefasDTO(totalAtribuidas, atualizadas, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula a taxa de atualização de tarefas em campo com filtro de período
     */
    public TaxaAtualizacaoTarefasDTO calcularTaxaAtualizacaoTarefas(Long obraId, LocalDate dataInicio, LocalDate dataFim) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = tarefaRepository.findTaxaAtualizacaoTarefasPorObraPeriodo(obraId, dataInicio, dataFim);
        } else {
            resultado = tarefaRepository.findTaxaAtualizacaoTarefasPeriodo(dataInicio, dataFim);
        }

        if (resultado.isEmpty()) {
            return new TaxaAtualizacaoTarefasDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long totalAtribuidas = ((Number) row[0]).longValue();
        Long atualizadas = ((Number) row[1]).longValue();
        Double percentual = totalAtribuidas > 0 ? (atualizadas * 100.0) / totalAtribuidas : 0.0;

        return new TaxaAtualizacaoTarefasDTO(totalAtribuidas, atualizadas, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula o índice de ocorrências por obra
     */
    public List<OcorrenciasPorObraDTO> calcularOcorrenciasPorObra(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = ocorrenciaRepository.findOcorrenciasPorObraEspecifica(obraId);
        } else {
            resultado = ocorrenciaRepository.findOcorrenciasPorObra();
        }
        
        List<OcorrenciasPorObraDTO> dtos = new ArrayList<>();

        for (Object[] row : resultado) {
            Long id = ((Number) row[0]).longValue();
            String obraNome = (String) row[1];
            Long totalOcorrencias = ((Number) row[2]).longValue();
            dtos.add(new OcorrenciasPorObraDTO(id, obraNome, totalOcorrencias));
        }

        return dtos;
    }

    /**
     * Calcula o índice de ocorrências por obra com filtro de período
     */
    public List<OcorrenciasPorObraDTO> calcularOcorrenciasPorObra(Long obraId, LocalDate dataInicio, LocalDate dataFim) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = ocorrenciaRepository.findOcorrenciasPorObraEspecificaPeriodo(obraId, dataInicio, dataFim);
        } else {
            resultado = ocorrenciaRepository.findOcorrenciasPorObraPeriodo(dataInicio, dataFim);
        }
        
        List<OcorrenciasPorObraDTO> dtos = new ArrayList<>();

        for (Object[] row : resultado) {
            Long id = ((Number) row[0]).longValue();
            String obraNome = (String) row[1];
            Long totalOcorrencias = ((Number) row[2]).longValue();
            dtos.add(new OcorrenciasPorObraDTO(id, obraNome, totalOcorrencias));
        }

        return dtos;
    }

    /**
     * Calcula o tempo médio de atendimento de RC
     */
    public TempoAtendimentoRCDTO calcularTempoMedioAtendimentoRC(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = requisicaoCompraRepository.findTempoMedioAtendimentoPorObra(obraId);
        } else {
            resultado = requisicaoCompraRepository.findTempoMedioAtendimento();
        }

        if (resultado.isEmpty()) {
            return new TempoAtendimentoRCDTO(0.0, 0L);
        }

        Object[] row = resultado.get(0);
        Double tempoMedio = row[0] != null ? ((Number) row[0]).doubleValue() : 0.0;
        Long total = ((Number) row[1]).longValue();

        return new TempoAtendimentoRCDTO(Math.round(tempoMedio * 100.0) / 100.0, total);
    }

    /**
     * Calcula o percentual de OCs entregues no prazo
     */
    public OrdensCompraEntreguesDTO calcularOrdensCompraEntregues(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = ordemCompraRepository.findOrdensEntreguesNoPrazoPorObra(obraId);
        } else {
            resultado = ordemCompraRepository.findOrdensEntreguesNoPrazo();
        }

        if (resultado.isEmpty()) {
            return new OrdensCompraEntreguesDTO(0L, 0L, 0.0);
        }

        Object[] row = resultado.get(0);
        Long total = ((Number) row[0]).longValue();
        Long noPrazo = ((Number) row[1]).longValue();
        Double percentual = total > 0 ? (noPrazo * 100.0) / total : 0.0;

        return new OrdensCompraEntreguesDTO(total, noPrazo, Math.round(percentual * 100.0) / 100.0);
    }

    /**
     * Calcula o giro de estoque por item
     */
    public List<GiroEstoqueDTO> calcularGiroEstoque(LocalDate dataInicio, LocalDate dataFim, Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = movimentacoesEstoqueRepository.findGiroEstoquePorObra(dataInicio, dataFim, obraId);
        } else {
            resultado = movimentacoesEstoqueRepository.findGiroEstoque(dataInicio, dataFim);
        }
        
        List<GiroEstoqueDTO> dtos = new ArrayList<>();

        for (Object[] row : resultado) {
            Long itemId = ((Number) row[0]).longValue();
            String itemNome = (String) row[1];
            Double saidas = row[2] != null ? ((Number) row[2]).doubleValue() : 0.0;
            Double estoqueMedio = row[3] != null ? ((Number) row[3]).doubleValue() : 0.0;
            Double giro = estoqueMedio > 0 ? saidas / estoqueMedio : 0.0;

            dtos.add(new GiroEstoqueDTO(itemId, itemNome, 
                    Math.round(giro * 100.0) / 100.0, 
                    saidas, 
                    estoqueMedio));
        }

        return dtos;
    }

    /**
     * Calcula o percentual do orçamento consumido por obra
     */
    public List<PercentualOrcamentoDTO> calcularPercentualOrcamento(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = orcamentosRepository.findPercentualOrcamentoPorObra(obraId);
        } else {
            resultado = orcamentosRepository.findPercentualOrcamentoGeral();
        }

        List<PercentualOrcamentoDTO> dtos = new ArrayList<>();

        for (Object[] row : resultado) {
            if (row.length < 4) {
                throw new IllegalStateException("Query resultado esperado 4 colunas, mas recebeu " + row.length + " colunas");
            }
            Long id = ((Number) row[0]).longValue();
            String nome = (String) row[1];
            BigDecimal orcado = (BigDecimal) row[2];
            BigDecimal realizado = row[3] != null ? (BigDecimal) row[3] : BigDecimal.ZERO;
            
            Double percentual = orcado.compareTo(BigDecimal.ZERO) > 0 
                    ? realizado.multiply(BigDecimal.valueOf(100))
                              .divide(orcado, 2, RoundingMode.HALF_UP)
                              .doubleValue()
                    : 0.0;

            dtos.add(new PercentualOrcamentoDTO(id, nome, orcado, realizado, percentual));
        }

        return dtos;
    }

    /**
     * Calcula a aderência financeira por categoria
     */
    public List<AderenciaFinanceiraCategoriaDTO> calcularAderenciaFinanceiraCategoria(Long obraId) {
        List<Object[]> resultado;
        if (obraId != null) {
            resultado = itensOrcamentoRepository.findAderenciaFinanceiraPorCategoria(obraId);
        } else {
            resultado = itensOrcamentoRepository.findAderenciaFinanceiraCategoriaGeral();
        }

        List<AderenciaFinanceiraCategoriaDTO> dtos = new ArrayList<>();

        for (Object[] row : resultado) {
            if (row.length < 4) {
                throw new IllegalStateException("Query resultado esperado 4 colunas, mas recebeu " + row.length + " colunas");
            }
            Long categoriaId = ((Number) row[0]).longValue();
            String categoriaNome = (String) row[1];
            BigDecimal orcado = (BigDecimal) row[2];
            BigDecimal realizado = row[3] != null ? (BigDecimal) row[3] : BigDecimal.ZERO;
            BigDecimal diferenca = realizado.subtract(orcado);
            
            Double percentual = orcado.compareTo(BigDecimal.ZERO) > 0 
                    ? realizado.multiply(BigDecimal.valueOf(100))
                              .divide(orcado, 2, RoundingMode.HALF_UP)
                              .doubleValue()
                    : 0.0;

            dtos.add(new AderenciaFinanceiraCategoriaDTO(
                    categoriaId, categoriaNome, orcado, realizado, diferenca, percentual));
        }

        return dtos;
    }
}
