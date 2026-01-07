package com.pucminas.ti.lumen.dto.relatorios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResumoGeralDTO {
    private TarefasNoPrazoDTO tarefasNoPrazo;
    private TarefasAtrasadasDTO tarefasAtrasadas;
    private ObrasComTemplateDTO obrasComTemplate;
    private TaxaAtualizacaoTarefasDTO taxaAtualizacaoTarefas;
    private List<OcorrenciasPorObraDTO> ocorrenciasPorObra;
    private TempoAtendimentoRCDTO tempoAtendimentoRC;
    private OrdensCompraEntreguesDTO ordensEntreguesPrazo;
    private List<GiroEstoqueDTO> giroEstoque;
    private List<PercentualOrcamentoDTO> percentualOrcamento;
    private List<AderenciaFinanceiraCategoriaDTO> aderenciaFinanceiraCategoria;
}
