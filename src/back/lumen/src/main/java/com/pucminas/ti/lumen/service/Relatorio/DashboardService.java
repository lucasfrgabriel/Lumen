package com.pucminas.ti.lumen.service.Relatorio;

import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.dto.relatorio.DashboardResponse;
import com.pucminas.ti.lumen.repository.LancamentosFinanceirosRepository;
import com.pucminas.ti.lumen.repository.OrcamentosRepository;
import com.pucminas.ti.lumen.repository.TarefaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class DashboardService {

    @Autowired
    private TarefaRepository tarefaRepository;

    @Autowired
    private LancamentosFinanceirosRepository lancamentosFinanceirosRepository;

    @Autowired
    private OrcamentosRepository orcamentosRepository;

    public DashboardResponse getResumoExecutivo(Long obraId) {

        BigDecimal mediaProgresso = calcularMediaDeProgresso(obraId);
        Double progressoFisico = mediaProgresso.doubleValue();

        BigDecimal totalGasto = lancamentosFinanceirosRepository.somarDespesasPorObra(obraId);
        BigDecimal totalOrcado = orcamentosRepository.somarTotalOrcadoPorObra(obraId);

        Double progressoFinanceiro = 0.0;

        if (totalOrcado.compareTo(BigDecimal.ZERO) > 0) {
            progressoFinanceiro = totalGasto.divide(totalOrcado, 4, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal(100))
                    .doubleValue();
        }

        return new DashboardResponse(progressoFisico, progressoFinanceiro, totalGasto, totalOrcado);
    }

    private BigDecimal calcularMediaDeProgresso(Long obraId){
        List<Tarefa> tarefas = tarefaRepository.findByObraId(obraId);
        BigDecimal somaProgresso = BigDecimal.ZERO;

        if(tarefas.isEmpty()){
            return BigDecimal.ZERO;
        }

        for(Tarefa tarefa : tarefas){
            somaProgresso = somaProgresso.add(BigDecimal.valueOf(tarefa.getProgresso()));
        }

        return somaProgresso.divide(BigDecimal.valueOf(tarefas.size()), 2, RoundingMode.HALF_UP);
    }
}
