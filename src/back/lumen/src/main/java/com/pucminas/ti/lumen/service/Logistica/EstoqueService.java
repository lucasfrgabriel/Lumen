package com.pucminas.ti.lumen.service.Logistica;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Estoque.Item;
import com.pucminas.ti.lumen.domain.Estoque.MovimentacaoEstoque;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.enums.TipoMovimentacao;
import com.pucminas.ti.lumen.dto.logistica.AjustarEstoqueDTO;
import com.pucminas.ti.lumen.dto.logistica.TransferirMaterialDTO;
import com.pucminas.ti.lumen.repository.ItensRepository;
import com.pucminas.ti.lumen.repository.MovimentacoesEstoqueRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;

import jakarta.persistence.EntityNotFoundException;

@Deprecated
@Service("logisticaEstoqueServiceOld")
public class EstoqueService {

    private final ItensRepository itensRepo;
    private final MovimentacoesEstoqueRepository movRepo;
    private final ObraRepository obraRepo;

    public EstoqueService(ItensRepository itensRepo, MovimentacoesEstoqueRepository movRepo, ObraRepository obraRepo) {
        this.itensRepo = itensRepo;
        this.movRepo = movRepo;
        this.obraRepo = obraRepo;
    }

    public List<Item> listarItens(String nome) {
        if (nome == null || nome.isBlank()) return itensRepo.findAll();
        return itensRepo.findByNomeContainingIgnoreCase(nome);
    }

    public List<Item> listarItensEstoqueBaixo() {
        // Critério simples: quantidadeEstoque == 0
        return itensRepo.findAll().stream().filter(i -> i.getQuantidadeEstoque().compareTo(BigDecimal.ZERO) <= 0).toList();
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
        MovimentacaoEstoque mov = new MovimentacaoEstoque();
        mov.setItem(item);
        mov.setTipo(TipoMovimentacao.TRANSFERENCIA);
        mov.setQuantidade(BigDecimal.valueOf(dto.quantidade()));
        mov.setObservacoes(dto.observacoes());
        mov.setObraDestino(obraDestino);
        // baixa do estoque central (simples)
        item.setQuantidadeEstoque(item.getQuantidadeEstoque().subtract(BigDecimal.valueOf(dto.quantidade())));
        itensRepo.save(item);
        return movRepo.save(mov);
    }
}
