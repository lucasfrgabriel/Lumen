package com.pucminas.ti.lumen.service.Logistica;

import java.math.BigDecimal;

import com.pucminas.ti.lumen.domain.ItemOrdemCompra;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Estoque.Item;
import com.pucminas.ti.lumen.domain.Estoque.MovimentacaoEstoque;
import com.pucminas.ti.lumen.domain.OrdemCompra;
import com.pucminas.ti.lumen.domain.enums.StatusOrdemCompra;
import com.pucminas.ti.lumen.domain.enums.TipoMovimentacao;
import com.pucminas.ti.lumen.dto.logistica.RegistrarEntradaDTO;
import com.pucminas.ti.lumen.dto.logistica.RegistrarEntradaResponse;
import com.pucminas.ti.lumen.repository.ItensRepository;
import com.pucminas.ti.lumen.repository.MovimentacoesEstoqueRepository;
import com.pucminas.ti.lumen.repository.OrdemCompraRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class RecebimentoLogisticaService {

    private final OrdemCompraRepository ordemCompraRepository;
    private final ItensRepository itensRepository;
    private final MovimentacoesEstoqueRepository movRepo;

    public RecebimentoLogisticaService(OrdemCompraRepository ordemCompraRepository,
                                       ItensRepository itensRepository,
                                       MovimentacoesEstoqueRepository movRepo) {
        this.ordemCompraRepository = ordemCompraRepository;
        this.itensRepository = itensRepository;
        this.movRepo = movRepo;
    }

    @Transactional
    public RegistrarEntradaResponse registrar(RegistrarEntradaDTO dto) {
        OrdemCompra oc = ordemCompraRepository.findById(dto.ordemCompraId())
                .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada id=" + dto.ordemCompraId()));

        int count = 0;
        boolean recebimentoParcial = false;

        if (dto.itensRecebidos() != null) {
            for (var i : dto.itensRecebidos()) {
                Item item = itensRepository.findById(i.itemId())
                        .orElseThrow(() -> new EntityNotFoundException("Item não encontrado id=" + i.itemId()));

                BigDecimal qtd = BigDecimal.valueOf(i.quantidadeRecebida());

                ItemOrdemCompra itemOrdem = oc.getItens().stream()
                        .filter(ioc -> ioc.getItem().getId().equals(i.itemId()))
                        .findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("Item recebido não pertence à ordem de compra."));

                if (qtd.compareTo(itemOrdem.getQuantidade()) < 0) {
                    recebimentoParcial = true;
                }

                item.setQuantidadeEstoque(item.getQuantidadeEstoque().add(qtd));
                itensRepository.save(item);

                MovimentacaoEstoque mov = new MovimentacaoEstoque();
                mov.setItem(item);
                mov.setTipo(TipoMovimentacao.ENTRADA);
                mov.setQuantidade(qtd);

                mov.setCustoUnitario(itemOrdem.getValorUnitario());

                if (oc.getRequisicaoCompra().getObraDestino() != null) {
                    mov.setObraDestino(oc.getRequisicaoCompra().getObraDestino());
                }

                mov.setObservacoes(dto.observacoes());

                movRepo.save(mov);
                count++;
            }
        }

        // Verificar se todos os itens foram recebidos ou se é parcial
        if (dto.itensRecebidos().size() < oc.getItens().size()) {
            recebimentoParcial = true;
        }

        // Atualizar status da ordem baseado no recebimento
        if (recebimentoParcial) {
            oc.setStatus(StatusOrdemCompra.RECEBIDA_PARCIALMENTE);
        } else {
            oc.setStatus(StatusOrdemCompra.RECEBIDA);
        }

        ordemCompraRepository.save(oc);

        return RegistrarEntradaResponse.ok(oc.getId(), count);
    }
}
