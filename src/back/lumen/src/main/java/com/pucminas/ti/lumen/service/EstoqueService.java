package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Estoque.Item;
import com.pucminas.ti.lumen.domain.Estoque.MovimentacaoEstoque;
import com.pucminas.ti.lumen.domain.Financeiro.CategoriaCusto;
import com.pucminas.ti.lumen.domain.Financeiro.LancamentoFinanceiro;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.TipoLancamento;
import com.pucminas.ti.lumen.domain.enums.TipoMovimentacao;
import com.pucminas.ti.lumen.dto.financeiro.BaixaEstoqueDTO;
import com.pucminas.ti.lumen.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class EstoqueService {

    @Autowired
    private ItensRepository itensRepository;

    @Autowired
    private MovimentacoesEstoqueRepository movimentacoesRepository;

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private CategoriasCustoRepository categoriasCustoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private LancamentosFinanceirosRepository lancamentosRepository;

    @Transactional
    public Long registrarBaixa(BaixaEstoqueDTO request, Long solicitanteId) {
        // Validar entrada
        if (request == null) {
            throw new IllegalArgumentException("Requisição de baixa não pode ser nula");
        }
        
        if (request.getItens() == null || request.getItens().isEmpty()) {
            throw new IllegalArgumentException("Pelo menos um item deve ser informado para a baixa");
        }
        
        // validar obra
        Obra obra = obraRepository.findById(request.getObraId())
                .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada com ID: " + request.getObraId()));

        // validar categoria de custo
        CategoriaCusto categoria = categoriasCustoRepository.findById(request.getCategoriaCustoId())
                .orElseThrow(() -> new EntityNotFoundException("Categoria de custo não encontrada com ID: " + request.getCategoriaCustoId()));

        // validar solicitante
        Usuario solicitante = usuarioRepository.findById(solicitanteId)
                .orElseThrow(() -> new EntityNotFoundException("Solicitante não encontrado com ID: " + solicitanteId));

        BigDecimal custoTotalGeral = BigDecimal.ZERO;

        // processar cada item da baixa
        for (BaixaEstoqueDTO.ItemBaixaDTO itemBaixa : request.getItens()) {
            // buscar item
            Item item = itensRepository.findById(itemBaixa.getItemId())
                    .orElseThrow(() -> new EntityNotFoundException("Item não encontrado: " + itemBaixa.getItemId()));

            // verificar estoque suficiente
            if (item.getQuantidadeEstoque().compareTo(itemBaixa.getQuantidade()) < 0) {
                throw new IllegalArgumentException("Estoque insuficiente para o item: " + item.getNome() + 
                    ". Disponível: " + item.getQuantidadeEstoque() + ", Solicitado: " + itemBaixa.getQuantidade());
            }

            // calcular custo unitário
            BigDecimal custoUnitario = calcularCustoUnitario(item.getId());

            // calcular custo total do item
            BigDecimal custoTotalItem = custoUnitario.multiply(itemBaixa.getQuantidade());
            custoTotalGeral = custoTotalGeral.add(custoTotalItem);

            // criar movimentação de saída
            MovimentacaoEstoque movimentacao = new MovimentacaoEstoque();
            movimentacao.setItem(item);
            movimentacao.setTipo(TipoMovimentacao.SAIDA);
            movimentacao.setQuantidade(itemBaixa.getQuantidade());
            movimentacao.setCustoUnitario(custoUnitario);
            movimentacao.setCustoTotal(custoTotalItem);
            movimentacao.setObservacoes(request.getObservacoes());
            movimentacao.setObraDestino(obra);
            movimentacao.setSolicitante(solicitante);

            movimentacoesRepository.save(movimentacao);

            // atualizar estoque do item
            item.setQuantidadeEstoque(item.getQuantidadeEstoque().subtract(itemBaixa.getQuantidade()));
            itensRepository.save(item);
        }

        // criar lançamento financeiro agregado
        LancamentoFinanceiro lancamento = new LancamentoFinanceiro();
        lancamento.setObra(obra);
        lancamento.setCategoriaCusto(categoria);
        lancamento.setDescricao("Baixa de estoque - " + request.getItens().size() + " itens");
        lancamento.setValor(custoTotalGeral);
        lancamento.setTipoLancamento(TipoLancamento.BAIXA_ESTOQUE);
        lancamento.setUsuarioLancamento(solicitante);

        lancamento = lancamentosRepository.save(lancamento);

        return lancamento.getId();
    }

    private BigDecimal calcularCustoUnitario(Long itemId) {
        //  tenta calcular custo médio ponderado das entradas
        BigDecimal custoMedio = movimentacoesRepository.calcularCustoMedioPonderado(itemId);
        
        if (custoMedio != null && custoMedio.compareTo(BigDecimal.ZERO) > 0) {
            return custoMedio.setScale(2, RoundingMode.HALF_UP);
        }

        // se não há entradas com custo, pega o ultimo custo unitario de entrada
        List<BigDecimal> ultimosCustos = movimentacoesRepository.findUltimoCustoUnitario(itemId, TipoMovimentacao.ENTRADA);
        if (!ultimosCustos.isEmpty()) {
            return ultimosCustos.get(0).setScale(2, RoundingMode.HALF_UP);
        }

        // se não há nenhum custo registrado, retorna zero
        return BigDecimal.ZERO;
    }
}