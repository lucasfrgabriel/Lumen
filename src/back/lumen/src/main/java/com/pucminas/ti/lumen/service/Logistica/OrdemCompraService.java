package com.pucminas.ti.lumen.service.Logistica;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Fornecedor;
import com.pucminas.ti.lumen.domain.OrdemCompra;
import com.pucminas.ti.lumen.domain.ItemOrdemCompra;
import com.pucminas.ti.lumen.domain.RequisicaoCompra;
    import com.pucminas.ti.lumen.domain.enums.StatusOrdemCompra;
    import com.pucminas.ti.lumen.dto.logistica.UpdateOrdemCompraDTO;
    import com.pucminas.ti.lumen.dto.logistica.ItemPrecoDTO;
    import com.pucminas.ti.lumen.dto.logistica.CreateMultiOrdemCompraDTO;
    import com.pucminas.ti.lumen.dto.logistica.ItemFornecedorPrecoDTO;
import com.pucminas.ti.lumen.repository.FornecedorRepository;
import com.pucminas.ti.lumen.repository.OrdemCompraRepository;
import com.pucminas.ti.lumen.repository.RequisicaoCompraRepository;
import com.pucminas.ti.lumen.repository.ItemOrdemCompraRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class OrdemCompraService {

    private final OrdemCompraRepository ordemRepo;
    private final RequisicaoCompraRepository requisicaoRepo;
    private final FornecedorRepository fornecedorRepo;
    private final ItemOrdemCompraRepository itemOrdemRepo;

    public OrdemCompraService(OrdemCompraRepository ordemRepo,
                              RequisicaoCompraRepository requisicaoRepo,
                              FornecedorRepository fornecedorRepo,
                              ItemOrdemCompraRepository itemOrdemRepo) {
        this.ordemRepo = ordemRepo;
        this.requisicaoRepo = requisicaoRepo;
        this.fornecedorRepo = fornecedorRepo;
        this.itemOrdemRepo = itemOrdemRepo;
    }

    public List<OrdemCompra> listar() {
        return ordemRepo.findAll();
    }

    public OrdemCompra buscar(Long id) { 
        return ordemRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada id=" + id));
    }

    @Transactional
    public OrdemCompra criar(Long requisicaoId, Long fornecedorId, LocalDateTime dataPrevistaEntrega, String observacoes) {
    RequisicaoCompra req = requisicaoRepo.findById(requisicaoId)
        .orElseThrow(() -> new EntityNotFoundException("Requisição não encontrada id=" + requisicaoId));
    Fornecedor f = fornecedorRepo.findById(fornecedorId)
        .orElseThrow(() -> new EntityNotFoundException("Fornecedor não encontrado id=" + fornecedorId));
        OrdemCompra oc = new OrdemCompra();
        oc.setRequisicaoCompra(req);
        oc.setFornecedor(f);
        oc.setDataEmissao(LocalDateTime.now());
        oc.setDataPrevistaEntrega(dataPrevistaEntrega);
            oc.setStatus(StatusOrdemCompra.APROVADA);
            oc.setObservacoes(observacoes);
            // calcula quantidade total agregada
            java.math.BigDecimal total = java.math.BigDecimal.ZERO;
            if (req.getItens() != null) {
                for (var rItem : req.getItens()) {
                    if (rItem.getQuantidade() != null) {
                        total = total.add(rItem.getQuantidade());
                    }
                }
            }
            oc.setQuantidade(total);
            OrdemCompra saved = ordemRepo.save(oc);
        // gerar itens da ordem baseados na requisição (preço ainda não definido => zero)
        if (req.getItens() != null) {
            req.getItens().forEach(rItem -> {
                ItemOrdemCompra ioc = new ItemOrdemCompra();
                ioc.setOrdemCompra(saved);
                ioc.setItem(rItem.getItem());
                ioc.setQuantidade(rItem.getQuantidade());
                ioc.setValorUnitario(java.math.BigDecimal.ZERO);
                itemOrdemRepo.save(ioc);
            });
        }
        return saved;
    }

    @Transactional
    public OrdemCompra criarMulti(CreateMultiOrdemCompraDTO dto) {
        RequisicaoCompra req = requisicaoRepo.findById(dto.requisicaoId())
            .orElseThrow(() -> new EntityNotFoundException("Requisição não encontrada id=" + dto.requisicaoId()));
        if (dto.fornecedorIds() == null || dto.fornecedorIds().isEmpty()) {
            throw new IllegalArgumentException("Lista de fornecedores não pode ser vazia");
        }
        // Primeiro fornecedor será considerado principal para retrocompatibilidade
        Fornecedor fornecedorPrincipal = fornecedorRepo.findById(dto.fornecedorIds().get(0))
            .orElseThrow(() -> new EntityNotFoundException("Fornecedor principal não encontrado id=" + dto.fornecedorIds().get(0)));
        OrdemCompra oc = new OrdemCompra();
        oc.setRequisicaoCompra(req);
        oc.setFornecedor(fornecedorPrincipal);
        oc.setDataEmissao(LocalDateTime.now());
        oc.setDataPrevistaEntrega(dto.dataPrevistaEntrega());
        oc.setStatus(StatusOrdemCompra.APROVADA);
        oc.setObservacoes(dto.observacoes());
        java.math.BigDecimal total = java.math.BigDecimal.ZERO;
        if (req.getItens() != null) {
            for (var rItem : req.getItens()) {
                if (rItem.getQuantidade() != null) total = total.add(rItem.getQuantidade());
            }
        }
        oc.setQuantidade(total);
        // Carregar lista completa de fornecedores
        List<Fornecedor> fornecedores = dto.fornecedorIds().stream().map(id -> fornecedorRepo.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Fornecedor não encontrado id=" + id))).toList();
        oc.setFornecedores(fornecedores);
        OrdemCompra saved = ordemRepo.save(oc);
        if (req.getItens() != null) {
            req.getItens().forEach(rItem -> {
                ItemOrdemCompra ioc = new ItemOrdemCompra();
                ioc.setOrdemCompra(saved);
                ioc.setItem(rItem.getItem());
                ioc.setQuantidade(rItem.getQuantidade());
                ioc.setValorUnitario(java.math.BigDecimal.ZERO);
                // fornecedor será atribuído depois via endpoint específico
                itemOrdemRepo.save(ioc);
            });
        }
        return saved;
    }

    @Transactional
    public OrdemCompra atualizar(Long id, UpdateOrdemCompraDTO dto) {
    OrdemCompra oc = ordemRepo.findById(id)
        .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada id=" + id));
        if (dto.status() != null) oc.setStatus(dto.status());
        if (dto.dataPrevistaEntrega() != null) oc.setDataPrevistaEntrega(dto.dataPrevistaEntrega());
        if (dto.observacoes() != null) oc.setObservacoes(dto.observacoes());
        return ordemRepo.save(oc);
    }

    @Transactional
        public OrdemCompra atualizarPrecos(Long ordemId, List<ItemPrecoDTO> itens) {
        OrdemCompra oc = ordemRepo.findById(ordemId)
            .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada id=" + ordemId));
        for (var ip : itens) {
            ItemOrdemCompra ioc = itemOrdemRepo.findById(ip.itemOrdemId())
                .orElseThrow(() -> new EntityNotFoundException("Item da ordem não encontrado id=" + ip.itemOrdemId()));
            if (!ioc.getOrdemCompra().getId().equals(ordemId)) {
                throw new IllegalArgumentException("Item " + ip.itemOrdemId() + " não pertence à ordem " + ordemId);
            }
            ioc.setValorUnitario(ip.valorUnitario());
            itemOrdemRepo.save(ioc);
        }
        return oc; // não precisa resave explicitamente, itens persistidos
    }

    @Transactional
    public OrdemCompra atualizarItensFornecedorPreco(Long ordemId, List<ItemFornecedorPrecoDTO> itens) {
        OrdemCompra oc = ordemRepo.findById(ordemId)
            .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada id=" + ordemId));
        for (var ip : itens) {
            ItemOrdemCompra ioc = itemOrdemRepo.findById(ip.itemOrdemId())
                .orElseThrow(() -> new EntityNotFoundException("Item da ordem não encontrado id=" + ip.itemOrdemId()));
            if (!ioc.getOrdemCompra().getId().equals(ordemId)) {
                throw new IllegalArgumentException("Item " + ip.itemOrdemId() + " não pertence à ordem " + ordemId);
            }
            if (ip.fornecedorId() != null) {
                Fornecedor f = fornecedorRepo.findById(ip.fornecedorId())
                    .orElseThrow(() -> new EntityNotFoundException("Fornecedor não encontrado id=" + ip.fornecedorId()));
                ioc.setFornecedor(f);
            }
            if (ip.valorUnitario() != null) ioc.setValorUnitario(ip.valorUnitario());
            itemOrdemRepo.save(ioc);
        }
        return oc;
    }

    @Transactional
    public OrdemCompra anexar(Long id, String url) {
    OrdemCompra oc = ordemRepo.findById(id)
        .orElseThrow(() -> new EntityNotFoundException("Ordem de compra não encontrada id=" + id));
        oc.setAnexoURL(url);
        return ordemRepo.save(oc);
    }
}
