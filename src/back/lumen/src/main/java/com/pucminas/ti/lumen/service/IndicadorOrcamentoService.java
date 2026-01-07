package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.dto.indicador.IndicadorOrcamentoDTO;
import com.pucminas.ti.lumen.dto.indicador.IndicadorOrcamentoGeraiDTO;
import com.pucminas.ti.lumen.repository.ItensOrcamentoRepository;
import com.pucminas.ti.lumen.repository.LancamentosFinanceirosRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class IndicadorOrcamentoService {

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private ItensOrcamentoRepository itensOrcamentoRepository;

    @Autowired
    private LancamentosFinanceirosRepository lancamentosRepository;

    /**
     * Calcula os indicadores de orçamento para uma obra específica
     * @param obraId ID da obra
     * @return IndicadorOrcamentoDTO com os dados calculados
     */
    @Transactional(readOnly = true)
    public IndicadorOrcamentoDTO obterIndicadorPorObra(Long obraId) {
        Obra obra = obraRepository.findById(obraId)
            .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada com ID: " + obraId));

        BigDecimal valorOrcado = itensOrcamentoRepository.somarOrcamentoPorObra(obraId);
        if (valorOrcado == null) {
            valorOrcado = BigDecimal.ZERO;
        }

        BigDecimal valorRealizado = lancamentosRepository.somarDespesasPorObra(obraId);
        if (valorRealizado == null) {
            valorRealizado = BigDecimal.ZERO;
        }

        return calcularIndicador(obra, valorOrcado, valorRealizado);
    }

    /**
     * Calcula os indicadores consolidados de todas as obras
     * @return IndicadorOrcamentoGeraiDTO com os dados consolidados
     */
    @Transactional(readOnly = true)
    public IndicadorOrcamentoGeraiDTO obterIndicadoresGerais() {
        List<Obra> obras = obraRepository.findAll();
        List<IndicadorOrcamentoDTO> indicadores = new ArrayList<>();

        BigDecimal totalOrcado = BigDecimal.ZERO;
        BigDecimal totalRealizado = BigDecimal.ZERO;
        int obrasComAlerta = 0;
        int obrasExcedidas = 0;

        for (Obra obra : obras) {
            BigDecimal valorOrcado = itensOrcamentoRepository.somarOrcamentoPorObra(obra.getId());
            if (valorOrcado == null) {
                valorOrcado = BigDecimal.ZERO;
            }

            BigDecimal valorRealizado = lancamentosRepository.somarDespesasPorObra(obra.getId());
            if (valorRealizado == null) {
                valorRealizado = BigDecimal.ZERO;
            }

            IndicadorOrcamentoDTO indicador = calcularIndicador(obra, valorOrcado, valorRealizado);
            indicadores.add(indicador);

            totalOrcado = totalOrcado.add(valorOrcado);
            totalRealizado = totalRealizado.add(valorRealizado);

            if ("ALERTA".equals(indicador.getStatus())) {
                obrasComAlerta++;
            } else if ("EXCEDIDO".equals(indicador.getStatus())) {
                obrasExcedidas++;
            }
        }

        BigDecimal diferenca = totalOrcado.subtract(totalRealizado);
        Double percentualConsumido = calcularPercentual(totalRealizado, totalOrcado);
        Double percentualDisponivel = 100.0 - percentualConsumido;

        IndicadorOrcamentoGeraiDTO dto = new IndicadorOrcamentoGeraiDTO();
        dto.setValorTotalOrcado(totalOrcado);
        dto.setValorTotalRealizado(totalRealizado);
        dto.setDiferenca(diferenca);
        dto.setPercentualConsumido(percentualConsumido);
        dto.setPercentualDisponivel(percentualDisponivel);
        dto.setTotalObras(obras.size());
        dto.setObrasComAlerta(obrasComAlerta);
        dto.setObrasExcedidas(obrasExcedidas);
        dto.setObrasPorStatus(indicadores);

        return dto;
    }

    /**
     * Calcula o indicador individual de uma obra
     */
    private IndicadorOrcamentoDTO calcularIndicador(Obra obra, BigDecimal valorOrcado, BigDecimal valorRealizado) {
        BigDecimal diferenca = valorOrcado.subtract(valorRealizado);
        Double percentualConsumido = calcularPercentual(valorRealizado, valorOrcado);
        Double percentualDisponivel = 100.0 - percentualConsumido;

        String status = determinarStatus(percentualConsumido);

        IndicadorOrcamentoDTO dto = new IndicadorOrcamentoDTO();
        dto.setObraId(obra.getId());
        dto.setObraNome(obra.getNome());
        dto.setValorOrcado(valorOrcado);
        dto.setValorRealizado(valorRealizado);
        dto.setDiferenca(diferenca);
        dto.setPercentualConsumido(percentualConsumido);
        dto.setPercentualDisponivel(percentualDisponivel);
        dto.setStatus(status);

        return dto;
    }

    /**
     * Determina o status baseado no percentual consumido
     * DENTRO_ORCAMENTO: <= 80%
     * ALERTA: 80% - 100%
     * EXCEDIDO: > 100%
     */
    private String determinarStatus(Double percentualConsumido) {
        if (percentualConsumido > 100.0) {
            return "EXCEDIDO";
        } else if (percentualConsumido >= 80.0) {
            return "ALERTA";
        } else {
            return "DENTRO_ORCAMENTO";
        }
    }

    /**
     * Calcula percentual com tratamento de divisão por zero
     */
    private Double calcularPercentual(BigDecimal numerador, BigDecimal denominador) {
        if (denominador.compareTo(BigDecimal.ZERO) == 0) {
            return 0.0;
        }
        return Math.round((numerador.doubleValue() / denominador.doubleValue() * 100.0) * 100.0) / 100.0;
    }
}