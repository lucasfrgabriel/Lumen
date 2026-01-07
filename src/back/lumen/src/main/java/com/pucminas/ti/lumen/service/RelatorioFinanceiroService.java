package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Financeiro.CategoriaCusto;
import com.pucminas.ti.lumen.domain.Financeiro.ItemOrcamento;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.dto.financeiro.RelatorioFinanceiroDTO;
import com.pucminas.ti.lumen.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RelatorioFinanceiroService {

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private ItensOrcamentoRepository itensOrcamentoRepository;

    @Autowired
    private LancamentosFinanceirosRepository lancamentosRepository;

    @Autowired
    private CategoriasCustoRepository categoriasCustoRepository;

    @Transactional(readOnly = true)
    public RelatorioFinanceiroDTO getComparativo(Long obraId) {
        // validar obra
        Obra obra = obraRepository.findById(obraId)
                .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada"));

        // buscar dados orçados por categoria
        List<ItemOrcamento> itensOrcamento = itensOrcamentoRepository.findByOrcamentoObraId(obraId);
        Map<Long, BigDecimal> orcadoPorCategoria = itensOrcamento.stream()
                .collect(Collectors.toMap(
                        item -> item.getCategoriaCusto().getId(),
                        ItemOrcamento::getValorOrcado,
                        BigDecimal::add
                ));

        // buscar dados realizados por categoria
        List<Object[]> realizadoData = lancamentosRepository.sumValorByObraIdGroupByCategoriaCusto(obraId);
        Map<Long, BigDecimal> realizadoPorCategoria = realizadoData.stream()
                .collect(Collectors.toMap(
                        row -> (Long) row[0],
                        row -> (BigDecimal) row[1]
                ));

        // obter todas as categorias envolvidas
        Set<Long> todasCategorias = new HashSet<>();
        todasCategorias.addAll(orcadoPorCategoria.keySet());
        todasCategorias.addAll(realizadoPorCategoria.keySet());

        // buscar informações das categorias
        List<CategoriaCusto> categorias = categoriasCustoRepository.findAllById(todasCategorias);
        Map<Long, String> nomesPorCategoria = categorias.stream()
                .collect(Collectors.toMap(CategoriaCusto::getId, CategoriaCusto::getNome));

        // criar DTOs comparativos por categoria
        List<RelatorioFinanceiroDTO.ComparativoCategoriaDTO> categoriasComparativo = todasCategorias.stream()
                .map(categoriaId -> {
                    BigDecimal orcado = orcadoPorCategoria.getOrDefault(categoriaId, BigDecimal.ZERO);
                    BigDecimal realizado = realizadoPorCategoria.getOrDefault(categoriaId, BigDecimal.ZERO);
                    BigDecimal saldo = orcado.subtract(realizado);

                    return new RelatorioFinanceiroDTO.ComparativoCategoriaDTO(
                            categoriaId,
                            nomesPorCategoria.get(categoriaId),
                            orcado,
                            realizado,
                            saldo
                    );
                })
                .sorted(Comparator.comparing(RelatorioFinanceiroDTO.ComparativoCategoriaDTO::getCategoriaNome))
                .collect(Collectors.toList());

        // calcular totais
        BigDecimal totalOrcado = orcadoPorCategoria.values().stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalRealizado = realizadoPorCategoria.values().stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // calcular percentual gasto
        BigDecimal percentualGasto = BigDecimal.ZERO;
        if (totalOrcado.compareTo(BigDecimal.ZERO) > 0) {
            percentualGasto = totalRealizado
                    .multiply(BigDecimal.valueOf(100))
                    .divide(totalOrcado, 2, RoundingMode.HALF_UP);
        }

        return new RelatorioFinanceiroDTO(
                obraId,
                obra.getNome(),
                categoriasComparativo,
                totalOrcado,
                totalRealizado,
                percentualGasto
        );
    }
}