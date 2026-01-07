package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.*;
import com.pucminas.ti.lumen.domain.enums.StatusOrdemCompra;
import com.pucminas.ti.lumen.domain.enums.TipoMovimentacaoEstoque;
import com.pucminas.ti.lumen.dto.recebimento.ItemRecebidoDTO;
import com.pucminas.ti.lumen.dto.recebimento.RecebimentoRequest;
import com.pucminas.ti.lumen.dto.recebimento.RecebimentoResponse;
import com.pucminas.ti.lumen.exception.RecebimentoException;
import com.pucminas.ti.lumen.repository.MovimentacaoEstoqueRepository;
import com.pucminas.ti.lumen.repository.OrdemCompraRepository;
import com.pucminas.ti.lumen.repository.RecebimentoRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RecebimentoService {

    @Autowired
    private RecebimentoRepository recebimentoRepository;

    @Autowired
    private OrdemCompraRepository ordemCompraRepository;

    @Autowired
    private MovimentacaoEstoqueRepository movimentacaoEstoqueRepository;

    @Transactional
    public RecebimentoResponse registrarEntrada(RecebimentoRequest request) {
        try {
            // Buscar e validar a OC
            OrdemCompra ordemCompra = buscarEValidarOrdemCompra(request.ordemCompraVinculada());

            // Validar quantidades recebidas
            validarQuantidadesRecebidas(ordemCompra, request.itensRecebidos());

            // Criar e salvar o recebimento
            Recebimento recebimento = criarRecebimento(request);
            recebimento = recebimentoRepository.save(recebimento);

            try {
                // Registrar movimentações de estoque
                registrarMovimentacoesEstoque(recebimento);

                // Atualizar status da OC
                atualizarStatusOrdemCompra(ordemCompra, request.itensRecebidos());
                
                return RecebimentoResponse.success();
            } catch (Exception e) {
                // Rollback manual em caso de erro após salvar o recebimento
                recebimentoRepository.delete(recebimento);
                throw new RecebimentoException("Erro ao processar recebimento", e);
            }
        } catch (EntityNotFoundException e) {
            return RecebimentoResponse.error("Registro não encontrado: " + e.getMessage());
        } catch (RecebimentoException e) {
            return RecebimentoResponse.error(e.getMessage());
        } catch (Exception e) {
            return RecebimentoResponse.error("Erro inesperado ao registrar entrada: " + e.getMessage());
        }
    }

    private OrdemCompra buscarEValidarOrdemCompra(Long id) {
        OrdemCompra ordemCompra = ordemCompraRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada"));

        if (ordemCompra.getStatus() != StatusOrdemCompra.EM_TRANSITO) {
            throw new RecebimentoException("Ordem de compra deve estar com status 'Em Trânsito' para registrar recebimento");
        }

        return ordemCompra;
    }

    private Recebimento criarRecebimento(RecebimentoRequest request) {
        Recebimento recebimento = new Recebimento();
        recebimento.setOrdemCompraVinculada(request.ordemCompraVinculada());
        recebimento.setDataRecebimento(request.dataRecebimento());
        recebimento.setObservacoes(request.observacoes());

        // Mapear itens recebidos
        recebimento.setItensRecebidos(
            request.itensRecebidos().stream()
                .map(item -> mapToItemRecebido(item, recebimento))
                .collect(Collectors.toList())
        );

        return recebimento;
    }

    private void validarQuantidadesRecebidas(OrdemCompra ordemCompra, List<ItemRecebidoDTO> itensRecebidos) {
        for (ItemRecebidoDTO itemRecebido : itensRecebidos) {
            // Encontrar o item na OC
            ItemOrdemCompra itemOC = ordemCompra.getItens().stream()
                .filter(i -> i.getItem().getId().equals(itemRecebido.itemId()))
                .findFirst()
                .orElseThrow(() -> new RecebimentoException("Item não encontrado na ordem de compra: " + itemRecebido.itemId()));

            // Converter Integer para BigDecimal para comparação
            BigDecimal qtdRecebida = new BigDecimal(itemRecebido.quantidade());
            
            // Verificar se quantidade recebida excede a solicitada
            if (qtdRecebida.compareTo(itemOC.getQuantidade()) > 0) {
                throw new RecebimentoException(
                    String.format("Quantidade recebida (%s) maior que a solicitada (%s) para o item %d",
                    qtdRecebida, itemOC.getQuantidade(), itemRecebido.itemId())
                );
            }
        }
    }

    private ItemRecebido mapToItemRecebido(ItemRecebidoDTO dto, Recebimento recebimento) {
        ItemRecebido item = new ItemRecebido();
        item.setRecebimento(recebimento);
        item.setItemId(dto.itemId());
        item.setQuantidade(dto.quantidade());
        item.setConforme(dto.conforme());
        return item;
    }

    private void registrarMovimentacoesEstoque(Recebimento recebimento) {
        OrdemCompra ordemCompra = ordemCompraRepository.findById(recebimento.getOrdemCompraVinculada())
            .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada"));

        for (ItemRecebido item : recebimento.getItensRecebidos()) {
            MovimentacaoEstoque movimentacao = new MovimentacaoEstoque();
            
            // Encontrar o Item da OC correspondente
            ItemOrdemCompra itemOC = ordemCompra.getItens().stream()
                .filter(i -> i.getItem().getId().equals(item.getItemId()))
                .findFirst()
                .orElseThrow(() -> new EntityNotFoundException("Item não encontrado na ordem de compra"));

            movimentacao.setItem(itemOC.getItem());
            movimentacao.setQuantidade(new BigDecimal(item.getQuantidade()));
            movimentacao.setTipo(TipoMovimentacaoEstoque.ENTRADA);
            movimentacao.setOrdemCompra(ordemCompra);
            movimentacao.setOrigemId(recebimento.getId());
            movimentacao.setOrigemTipo("RECEBIMENTO");
            
            movimentacaoEstoqueRepository.save(movimentacao);
        }
    }

    private void atualizarStatusOrdemCompra(OrdemCompra ordemCompra, List<ItemRecebidoDTO> itensRecebidos) {
        // TODO: Implementar lógica para determinar se é recebimento total ou parcial
        // e atualizar o status da OC apropriadamente (RECEBIDA ou RECEBIDA_PARCIALMENTE)
        ordemCompra.setStatus(StatusOrdemCompra.RECEBIDA);
        ordemCompraRepository.save(ordemCompra);
    }
}