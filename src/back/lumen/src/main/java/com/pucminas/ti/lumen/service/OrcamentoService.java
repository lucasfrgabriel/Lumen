package com.pucminas.ti.lumen.service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Financeiro.CategoriaCusto;
import com.pucminas.ti.lumen.domain.Financeiro.ItemOrcamento;
import com.pucminas.ti.lumen.domain.Financeiro.Orcamento;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.dto.financeiro.CriarOrcamentoRequest;
import com.pucminas.ti.lumen.dto.financeiro.ItemOrcamentoDTO;
import com.pucminas.ti.lumen.dto.financeiro.OrcamentoDTO;
import com.pucminas.ti.lumen.repository.CategoriasCustoRepository;
import com.pucminas.ti.lumen.repository.ItensOrcamentoRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.OrcamentosRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class OrcamentoService {

    @Autowired
    private OrcamentosRepository orcamentosRepository;

    @Autowired
    private ItensOrcamentoRepository itensOrcamentoRepository;

    @Autowired
    private CategoriasCustoRepository categoriasCustoRepository;

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Transactional
    public OrcamentoDTO criarOuAtualizarOrcamento(CriarOrcamentoRequest request) {
        // validar obra e responsável
        Obra obra = obraRepository.findById(request.getObraId())
                .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada"));
        
        Usuario responsavel = usuarioRepository.findById(request.getResponsavelId())
                .orElseThrow(() -> new EntityNotFoundException("Responsável não encontrado"));

        // validar categorias de custo
        for (CriarOrcamentoRequest.ItemOrcamentoRequest itemRequest : request.getItens()) {
            if (!categoriasCustoRepository.existsById(itemRequest.getCategoriaCustoId())) {
                throw new EntityNotFoundException("Categoria de custo não encontrada: " + itemRequest.getCategoriaCustoId());
            }
        }

        // buscar orçamento existente ou criar novo
        Orcamento orcamento = orcamentosRepository.findByObraId(request.getObraId())
                .orElse(new Orcamento());

        if (orcamento.getId() == null) {
            // novo orçamento
            orcamento.setObra(obra);
            orcamento.setResponsavel(responsavel);
            orcamento.setDataOrcamento(LocalDate.now());
        } else {
            // atualizar orçamento existente - remover itens antigos
            itensOrcamentoRepository.deleteByOrcamentoId(orcamento.getId());
            // garante que os deletes sejam aplicados antes das novas inserções
            itensOrcamentoRepository.flush();
        }

        // salvar orçamento primeiro
        orcamento = orcamentosRepository.save(orcamento);
        
        java.util.Map<Long, java.math.BigDecimal> somaPorCategoria = new java.util.HashMap<>();
        for (CriarOrcamentoRequest.ItemOrcamentoRequest itemRequest : request.getItens()) {
            Long catId = itemRequest.getCategoriaCustoId();
            java.math.BigDecimal atual = somaPorCategoria.getOrDefault(catId, java.math.BigDecimal.ZERO);
            java.math.BigDecimal novo = atual.add(itemRequest.getValorOrcado());
            somaPorCategoria.put(catId, novo);
        }

        // criar novos itens consolidados (um por categoria)
        for (java.util.Map.Entry<Long, java.math.BigDecimal> entry : somaPorCategoria.entrySet()) {
            Long categoriaId = entry.getKey();
            java.math.BigDecimal valor = entry.getValue();

            CategoriaCusto categoria = categoriasCustoRepository.findById(categoriaId)
                    .orElseThrow(() -> new EntityNotFoundException("Categoria não encontrada"));

            ItemOrcamento item = new ItemOrcamento();
            item.setOrcamento(orcamento);
            item.setCategoriaCusto(categoria);
            item.setValorOrcado(valor);

            itensOrcamentoRepository.save(item);
        }

        return getOrcamentoPorObra(request.getObraId());
    }

    @Transactional(readOnly = true)
    public OrcamentoDTO getOrcamentoPorObra(Long obraId) {
        Orcamento orcamento = orcamentosRepository.findByObraIdWithItens(obraId)
                .orElse(null);

        if (orcamento == null) {
            Obra obra = obraRepository.findById(obraId)
                    .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada"));
            
            return new OrcamentoDTO(
                    null,
                    obra.getId(),
                    obra.getNome(),
                    null,
                    null,
                    null,
                    List.of(),
                    java.math.BigDecimal.ZERO
            );
        }

        List<ItemOrcamentoDTO> itensDTO = orcamento.getItens().stream()
                .map(item -> new ItemOrcamentoDTO(
                        item.getId(),
                        item.getCategoriaCusto().getId(),
                        item.getCategoriaCusto().getNome(),
                        item.getValorOrcado()
                ))
                .collect(Collectors.toList());

        return new OrcamentoDTO(
                orcamento.getId(),
                orcamento.getObra().getId(),
                orcamento.getObra().getNome(),
                orcamento.getResponsavel().getId(),
                orcamento.getResponsavel().getNome(),
                orcamento.getDataOrcamento(),
                itensDTO,
                orcamento.getValorTotalOrcado()
        );
    }

    @Transactional(readOnly = true)
    public boolean temOrcamento(Long obraId) {
        return orcamentosRepository.existsByObraId(obraId);
    }

    @Transactional(readOnly = true)
    public List<Long> getCategoriasDoOrcamento(Long obraId) {
        List<ItemOrcamento> itens = itensOrcamentoRepository.findByOrcamentoObraId(obraId);
        return itens.stream()
                .map(item -> item.getCategoriaCusto().getId())
                .collect(Collectors.toList());
    }
}