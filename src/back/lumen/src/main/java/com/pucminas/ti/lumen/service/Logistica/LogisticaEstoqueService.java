package com.pucminas.ti.lumen.service.Logistica;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Estoque.Item;
import com.pucminas.ti.lumen.domain.Estoque.MovimentacaoEstoque;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.OrdemCompra;
import com.pucminas.ti.lumen.domain.enums.StatusOrdemCompra;
import com.pucminas.ti.lumen.domain.enums.TipoMovimentacao;
import com.pucminas.ti.lumen.dto.logistica.AjustarEstoqueDTO;
import com.pucminas.ti.lumen.dto.logistica.RegistrarEntradaDTO;
import com.pucminas.ti.lumen.dto.logistica.TransferirMaterialDTO;
import com.pucminas.ti.lumen.repository.ItensRepository;
import com.pucminas.ti.lumen.repository.MovimentacoesEstoqueRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.OrdemCompraRepository;

import jakarta.persistence.EntityNotFoundException;

/**
 * Serviço focado nas operações de logística sobre o estoque (ajustes, transferências,
 * histórico e listagens), separado do serviço genérico existente {@code EstoqueService}
 * para evitar colisão de bean e responsabilidades.
 */
@Service("logisticaEstoqueService")
public class LogisticaEstoqueService {

    private final ItensRepository itensRepo;
    private final MovimentacoesEstoqueRepository movRepo;
    private final ObraRepository obraRepo;
    private final OrdemCompraRepository ordemRepo;

    public LogisticaEstoqueService(ItensRepository itensRepo,
                                   MovimentacoesEstoqueRepository movRepo,
                                   ObraRepository obraRepo,
                                   OrdemCompraRepository ordemRepo) {
        this.itensRepo = itensRepo;
        this.movRepo = movRepo;
        this.obraRepo = obraRepo;
        this.ordemRepo = ordemRepo;
    }

    public List<Item> listarItens(String nome) {
        if (nome == null || nome.isBlank()) return itensRepo.findAll();
        return itensRepo.findByNomeContainingIgnoreCase(nome);
    }

    public List<Item> listarItensEstoqueBaixo() {
        return itensRepo.findAll().stream().filter(i -> i.getQuantidadeEstoque().compareTo(BigDecimal.ZERO) <= 0).toList();
    }

    @Transactional
    public Item criarItem(Item item) {
        item.setId(null);
        // define estoque inicial como zero se não informado
        if (item.getQuantidadeEstoque() == null) {
            item.setQuantidadeEstoque(BigDecimal.ZERO);
        }
        // gera código automaticamente se não fornecido
        if (item.getCodigo() == null || item.getCodigo().isBlank()) {
            item.setCodigo(gerarCodigoUnico());
        }

        if (item.getUnidade() != null && !item.getUnidade().isBlank()) {
            item.setUnidadeMedida(item.getUnidade());
        } else if (item.getUnidadeMedida() != null && !item.getUnidadeMedida().isBlank()) {
            item.setUnidade(item.getUnidadeMedida());
        }
        return itensRepo.save(item);
    }

    private String gerarCodigoUnico() {
        // gera código no formato EST-TIMESTAMP-RANDOM (ex: EST-1732137600-A3F)
        long timestamp = System.currentTimeMillis() / 1000;
        String random = String.format("%03X", (int)(Math.random() * 4096));
        return String.format("EST-%d-%s", timestamp, random);
    }

    public List<MovimentacaoEstoque> historico(Long itemId) {
        return movRepo.findByItemIdOrderByDataMovimentacaoDesc(itemId);
    }

    @Transactional
    public MovimentacaoEstoque ajustar(AjustarEstoqueDTO dto) {
        Item item = itensRepo.findById(dto.itemId())
                .orElseThrow(() -> new EntityNotFoundException("Item não encontrado id=" + dto.itemId()));
        MovimentacaoEstoque mov = new MovimentacaoEstoque();
        mov.setItem(item);
        mov.setTipo(TipoMovimentacao.AJUSTE);
        mov.setQuantidade(BigDecimal.valueOf(dto.quantidade()));
        mov.setObservacoes(dto.observacoes());
        mov.setCustoUnitario(BigDecimal.ZERO);
        // aplica ajuste na quantidade
        item.setQuantidadeEstoque(item.getQuantidadeEstoque().add(BigDecimal.valueOf(dto.quantidade())));
        itensRepo.save(item);
        return movRepo.save(mov);
    }

    @Transactional
    public MovimentacaoEstoque transferir(TransferirMaterialDTO dto) {
        Item item = itensRepo.findById(dto.itemId())
                .orElseThrow(() -> new EntityNotFoundException("Item não encontrado id=" + dto.itemId()));
        Obra obraDestino = obraRepo.findById(dto.obraDestinoId())
                .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada id=" + dto.obraDestinoId()));
        // valida disponibilidade
        BigDecimal qtd = BigDecimal.valueOf(dto.quantidade());
        if (item.getQuantidadeEstoque().compareTo(qtd) < 0) {
            throw new IllegalArgumentException("Quantidade indisponível para transferência");
        }
        MovimentacaoEstoque mov = new MovimentacaoEstoque();
        mov.setItem(item);
        mov.setTipo(TipoMovimentacao.TRANSFERENCIA);
        mov.setQuantidade(qtd);
        mov.setObservacoes(dto.observacoes());
        mov.setObraDestino(obraDestino);
        mov.setCustoUnitario(BigDecimal.ZERO);
        // baixa do estoque central
        item.setQuantidadeEstoque(item.getQuantidadeEstoque().subtract(qtd));
        itensRepo.save(item);
        return movRepo.save(mov);
    }

    @Transactional
    public OrdemCompra registrarEntrada(RegistrarEntradaDTO dto) {
        OrdemCompra oc = ordemRepo.findById(dto.ordemCompraId())
                .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada id=" + dto.ordemCompraId()));

        List<MovimentacaoEstoque> movimentosCriados = new ArrayList<>();
        if (dto.itensRecebidos() != null) {
            for (var itemDto : dto.itensRecebidos()) {
                Item item = itensRepo.findById(itemDto.itemId())
                        .orElseThrow(() -> new EntityNotFoundException("Item não encontrado id=" + itemDto.itemId()));
                BigDecimal qtd = BigDecimal.valueOf(itemDto.quantidadeRecebida());

                // atualiza estoque
                item.setQuantidadeEstoque(item.getQuantidadeEstoque().add(qtd));
                itensRepo.save(item);

                // registra movimentação de entrada
                MovimentacaoEstoque mov = new MovimentacaoEstoque();
                mov.setItem(item);
                mov.setTipo(TipoMovimentacao.ENTRADA);
                mov.setQuantidade(qtd);
                mov.setObservacoes(dto.observacoes());
                movRepo.save(mov);
                movimentosCriados.add(mov);
            }
        }

        // atualiza status da OC e anexo se informado
        if (dto.notaFiscalURL() != null && !dto.notaFiscalURL().isBlank()) {
            oc.setAnexoURL(dto.notaFiscalURL());
        }
        oc.setStatus(StatusOrdemCompra.RECEBIDA);
        return ordemRepo.save(oc);
    }
}
