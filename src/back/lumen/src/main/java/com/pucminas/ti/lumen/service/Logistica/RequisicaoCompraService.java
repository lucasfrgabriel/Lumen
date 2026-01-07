package com.pucminas.ti.lumen.service.Logistica;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.RequisicaoCompra;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.StatusRequisicao;
import com.pucminas.ti.lumen.domain.logistica.RequisicaoCompraItem;
import com.pucminas.ti.lumen.dto.logistica.CreateRequisicaoCompraDTO;
import com.pucminas.ti.lumen.repository.ItensRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.RequisicaoCompraRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class RequisicaoCompraService {

    private final RequisicaoCompraRepository requisicaoRepo;
    private final UsuarioRepository usuarioRepo;
    private final ObraRepository obraRepo;
    private final ItensRepository itensRepo;

    public RequisicaoCompraService(RequisicaoCompraRepository requisicaoRepo,
                                   UsuarioRepository usuarioRepo,
                                   ObraRepository obraRepo,
                                   ItensRepository itensRepo) {
        this.requisicaoRepo = requisicaoRepo;
        this.usuarioRepo = usuarioRepo;
        this.obraRepo = obraRepo;
        this.itensRepo = itensRepo;
    }

    @Transactional
    public RequisicaoCompra criar(Long solicitanteId, CreateRequisicaoCompraDTO dto) {
        Usuario solicitante = usuarioRepo.findById(solicitanteId)
                .orElseThrow(() -> new EntityNotFoundException("Solicitante não encontrado id=" + solicitanteId));

        Obra obraDestino = null;
        if (dto.obraDestinoId() != null) {
            obraDestino = obraRepo.findById(dto.obraDestinoId())
                    .orElseThrow(() -> new EntityNotFoundException("Obra destino não encontrada id=" + dto.obraDestinoId()));
        }

        RequisicaoCompra requisicao = new RequisicaoCompra();
        requisicao.setSolicitante(solicitante);
        requisicao.setObraDestino(obraDestino);
        requisicao.setDestinoRequisicao(dto.destinoRequisicao());
        requisicao.setDataNecessidade(dto.dataNecessidade());
        requisicao.setJustificativa(dto.justificativa());
        requisicao.setStatus(dto.rascunho() ? StatusRequisicao.RASCUNHO : StatusRequisicao.PENDENTE);
        requisicao = requisicaoRepo.save(requisicao);

        if (dto.itens() != null && !dto.itens().isEmpty()) {
            java.util.List<Long> itensNaoEncontrados = new java.util.ArrayList<>();
            for (var iDto : dto.itens()) {
                if (iDto.itemId() == null) {
                    if (!dto.rascunho()) {
                        // itemId não pode ser nulo
                        throw new IllegalArgumentException("itemId não pode ser nulo em requisição não rascunho");
                    }
                    // pula este item em modo rascunho
                    continue;
                }
                var optItem = itensRepo.findById(iDto.itemId());
                if (optItem.isEmpty()) {
                    if (!dto.rascunho()) {
                        itensNaoEncontrados.add(iDto.itemId());
                        continue;
                    }
                    // em rascunho, se item não existe ainda, ignoramos para permitir salvar parcial
                    continue;
                }
                var item = optItem.get();
                RequisicaoCompraItem rcItem = new RequisicaoCompraItem();
                rcItem.setRequisicaoCompra(requisicao);
                rcItem.setItem(item);
                rcItem.setQuantidade(java.math.BigDecimal.valueOf(iDto.quantidade()));
                requisicao.getItens().add(rcItem);
            }
            if (!itensNaoEncontrados.isEmpty()) {
                throw new EntityNotFoundException("Itens não encontrados ids=" + itensNaoEncontrados);
            }
            requisicao = requisicaoRepo.save(requisicao);
        }
        return requisicao;
    }

    public List<RequisicaoCompra> listar() {
        return requisicaoRepo.findAll();
    }

    public List<RequisicaoCompra> listarAprovadasSemOrdem() {
        return requisicaoRepo.findAprovadasSemOrdem();
    }

    public RequisicaoCompra buscar(Long id) {
        return requisicaoRepo.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Requisição não encontrada id=" + id));
    }

    @Transactional
    public RequisicaoCompra aprovar(Long id) {
        RequisicaoCompra requisicao = buscar(id);
        if (requisicao.getStatus() != StatusRequisicao.PENDENTE) {
            throw new IllegalStateException("Apenas requisições PENDENTES podem ser aprovadas");
        }
        requisicao.setStatus(StatusRequisicao.APROVADA);
        return requisicaoRepo.save(requisicao);
    }

    @Transactional
    public RequisicaoCompra rejeitar(Long id) {
        RequisicaoCompra requisicao = buscar(id);
        if (requisicao.getStatus() != StatusRequisicao.PENDENTE) {
            throw new IllegalStateException("Apenas requisições PENDENTES podem ser rejeitadas");
        }
        requisicao.setStatus(StatusRequisicao.REJEITADA);
        return requisicaoRepo.save(requisicao);
    }
}
