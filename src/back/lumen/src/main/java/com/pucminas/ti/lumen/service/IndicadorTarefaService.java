package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.dto.indicador.IndicadorPercentualTarefasDTO;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.TarefaRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class IndicadorTarefaService {

    @Autowired
    private TarefaRepository tarefaRepository;

    @Autowired
    private ObraRepository obraRepository;

    /**
     * Calcula e retorna os indicadores de tarefas para uma obra específica
     * @param obraId ID da obra
     * @return IndicadorPercentualTarefasDTO com os dados calculados
     */
    @Transactional(readOnly = true)
    public IndicadorPercentualTarefasDTO obterIndicadoresPorObra(Long obraId) {
        Obra obra = obraRepository.findById(obraId)
            .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada com ID: " + obraId));

        List<Object[]> resultado = tarefaRepository.findIndicadoresPorObra(obraId);
        
        if (resultado.isEmpty() || resultado.get(0) == null) {
            return criarIndicadorVazio(obra);
        }

        return processarResultadoQuery(resultado.get(0), obra);
    }

    /**
     * Calcula e retorna os indicadores gerais de todas as tarefas do sistema
     * @return IndicadorPercentualTarefasDTO com os dados calculados
     */
    @Transactional(readOnly = true)
    public IndicadorPercentualTarefasDTO obterIndicadoresGerais() {
        List<Object[]> resultado = tarefaRepository.findIndicadoresGerais();
        
        if (resultado.isEmpty() || resultado.get(0) == null) {
            return criarIndicadorVazioGeral();
        }

        return processarResultadoQueryGeral(resultado.get(0));
    }

    /**
     * Processa o resultado da query e calcula os percentuais
     */
    private IndicadorPercentualTarefasDTO processarResultadoQuery(Object[] resultado, Obra obra) {
        Long totalTarefas = ((Number) resultado[0]).longValue();
        Long tarefasConcluidas = ((Number) resultado[1]).longValue();
        Long tarefasNoPrazo = ((Number) resultado[2]).longValue();
        Long tarefasAtrasadas = ((Number) resultado[3]).longValue();

        Double percentualConclusao = calcularPercentual(tarefasConcluidas, totalTarefas);
        Double percentualNoPrazo = calcularPercentual(tarefasNoPrazo, tarefasConcluidas);
        Double percentualAtraso = calcularPercentual(tarefasAtrasadas, totalTarefas);

        IndicadorPercentualTarefasDTO dto = new IndicadorPercentualTarefasDTO();
        dto.setObraId(obra.getId());
        dto.setObraNome(obra.getNome());
        dto.setTotalTarefas(totalTarefas);
        dto.setTarefasConcluidas(tarefasConcluidas);
        dto.setTarefasNoPrazo(tarefasNoPrazo);
        dto.setTarefasAtrasadas(tarefasAtrasadas);
        dto.setPercentualConclusao(percentualConclusao);
        dto.setPercentualNoPrazo(percentualNoPrazo);
        dto.setPercentualAtraso(percentualAtraso);

        return dto;
    }

    /**
     * Processa o resultado da query geral
     */
    private IndicadorPercentualTarefasDTO processarResultadoQueryGeral(Object[] resultado) {
        Long totalTarefas = ((Number) resultado[0]).longValue();
        Long tarefasConcluidas = ((Number) resultado[1]).longValue();
        Long tarefasNoPrazo = ((Number) resultado[2]).longValue();
        Long tarefasAtrasadas = ((Number) resultado[3]).longValue();

        Double percentualConclusao = calcularPercentual(tarefasConcluidas, totalTarefas);
        Double percentualNoPrazo = calcularPercentual(tarefasNoPrazo, tarefasConcluidas);
        Double percentualAtraso = calcularPercentual(tarefasAtrasadas, totalTarefas);

        IndicadorPercentualTarefasDTO dto = new IndicadorPercentualTarefasDTO();
        dto.setObraId(null);
        dto.setObraNome("Indicadores Gerais");
        dto.setTotalTarefas(totalTarefas);
        dto.setTarefasConcluidas(tarefasConcluidas);
        dto.setTarefasNoPrazo(tarefasNoPrazo);
        dto.setTarefasAtrasadas(tarefasAtrasadas);
        dto.setPercentualConclusao(percentualConclusao);
        dto.setPercentualNoPrazo(percentualNoPrazo);
        dto.setPercentualAtraso(percentualAtraso);

        return dto;
    }

    /**
     * Calcula percentual com tratamento de divisão por zero
     */
    private Double calcularPercentual(Long numerador, Long denominador) {
        if (denominador == 0) {
            return 0.0;
        }
        return Math.round((numerador * 100.0 / denominador) * 100.0) / 100.0;
    }

    /**
     * Cria um indicador vazio para uma obra
     */
    private IndicadorPercentualTarefasDTO criarIndicadorVazio(Obra obra) {
        IndicadorPercentualTarefasDTO dto = new IndicadorPercentualTarefasDTO();
        dto.setObraId(obra.getId());
        dto.setObraNome(obra.getNome());
        dto.setTotalTarefas(0L);
        dto.setTarefasConcluidas(0L);
        dto.setTarefasNoPrazo(0L);
        dto.setTarefasAtrasadas(0L);
        dto.setPercentualConclusao(0.0);
        dto.setPercentualNoPrazo(0.0);
        dto.setPercentualAtraso(0.0);
        return dto;
    }

    /**
     * Cria um indicador vazio geral
     */
    private IndicadorPercentualTarefasDTO criarIndicadorVazioGeral() {
        IndicadorPercentualTarefasDTO dto = new IndicadorPercentualTarefasDTO();
        dto.setObraId(null);
        dto.setObraNome("Indicadores Gerais");
        dto.setTotalTarefas(0L);
        dto.setTarefasConcluidas(0L);
        dto.setTarefasNoPrazo(0L);
        dto.setTarefasAtrasadas(0L);
        dto.setPercentualConclusao(0.0);
        dto.setPercentualNoPrazo(0.0);
        dto.setPercentualAtraso(0.0);
        return dto;
    }
}