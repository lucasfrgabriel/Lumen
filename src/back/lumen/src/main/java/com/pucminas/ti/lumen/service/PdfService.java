package com.pucminas.ti.lumen.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pucminas.ti.lumen.dto.financeiro.RelatorioFinanceiroDTO;
import com.pucminas.ti.lumen.util.PdfUtils;

@Service
public class PdfService {

    @Autowired
    private PdfUtils pdfUtils;

    @Autowired
    private RelatorioFinanceiroService relatorioService;

    public byte[] gerarRelatorioFinanceiroPDF(Long obraId) {
        try {
            RelatorioFinanceiroDTO relatorio = relatorioService.getComparativo(obraId);
            return pdfUtils.gerarRelatorioFinanceiroPDF(relatorio);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF do relatório financeiro", e);
        }
    }
}