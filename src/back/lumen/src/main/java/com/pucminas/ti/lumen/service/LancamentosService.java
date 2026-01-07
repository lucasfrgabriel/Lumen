package com.pucminas.ti.lumen.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Financeiro.CategoriaCusto;
import com.pucminas.ti.lumen.domain.Financeiro.LancamentoFinanceiro;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.dto.financeiro.CriarLancamentoRequest;
import com.pucminas.ti.lumen.dto.financeiro.ExtratoLancamentosDTO;
import com.pucminas.ti.lumen.dto.financeiro.LancamentoFinanceiroDTO;
import com.pucminas.ti.lumen.repository.CategoriasCustoRepository;
import com.pucminas.ti.lumen.repository.LancamentosFinanceirosRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class LancamentosService {

    @Autowired
    private LancamentosFinanceirosRepository lancamentosRepository;

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private CategoriasCustoRepository categoriasCustoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private OrcamentoService orcamentoService;

    @Transactional
    public LancamentoFinanceiroDTO lancarCusto(CriarLancamentoRequest request, Long usuarioId) {
        // validar obra
        Obra obra = obraRepository.findById(request.getObraId())
                .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada"));

        // validar categoria de custo
        CategoriaCusto categoria = categoriasCustoRepository.findById(request.getCategoriaCustoId())
                .orElseThrow(() -> new EntityNotFoundException("Categoria de custo não encontrada"));

        // verificar se a categoria pertence ao orçamento da obra
        if (!orcamentoService.temOrcamento(request.getObraId())) {
            throw new IllegalArgumentException("O orçamento da obra não está definido. Você deve criar o orçamento antes de lançar custos.");
        }

        List<Long> categoriasOrcamento = orcamentoService.getCategoriasDoOrcamento(request.getObraId());
        if (!categoriasOrcamento.contains(request.getCategoriaCustoId())) {
            throw new IllegalArgumentException("A categoria de custo selecionada não consta no orçamento. Você deve adicionar este item ao orçamento antes de lançar o custo.");
        }

        // validar usuário
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado"));

        // criar lançamento
        LancamentoFinanceiro lancamento = new LancamentoFinanceiro();
        lancamento.setObra(obra);
        lancamento.setCategoriaCusto(categoria);
        lancamento.setDescricao(request.getDescricao());
        lancamento.setValor(request.getValor());
        lancamento.setAnexoComprovanteUrl(request.getAnexoComprovanteUrl());
        lancamento.setTipoLancamento(request.getTipoLancamento());
        lancamento.setUsuarioLancamento(usuario);

        lancamento = lancamentosRepository.save(lancamento);

        return convertToDTO(lancamento);
    }

    @Transactional(readOnly = true)
    public ExtratoLancamentosDTO listarLancamentos(Long obraId, Pageable pageable) {
        Page<LancamentoFinanceiro> page = lancamentosRepository.findByObraIdOrderByCreatedAtDesc(obraId, pageable);
        
        List<LancamentoFinanceiroDTO> items = page.getContent().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new ExtratoLancamentosDTO(
                items,
                page.getTotalElements(),
                page.getNumber(),
                page.getSize(),
                page.getTotalPages()
        );
    }

    @Transactional
    public LancamentoFinanceiroDTO atualizarLancamento(Long id, CriarLancamentoRequest request, Long usuarioId) {
        // buscar lançamento existente
        LancamentoFinanceiro lancamento = lancamentosRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Lançamento não encontrado"));

        boolean obraMudou = !lancamento.getObra().getId().equals(request.getObraId());
        boolean categoriaMudou = !lancamento.getCategoriaCusto().getId().equals(request.getCategoriaCustoId());

        // validar obra (se mudou)
        if (obraMudou) {
            Obra obra = obraRepository.findById(request.getObraId())
                    .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada"));
            lancamento.setObra(obra);
        }

        // validar categoria de custo (se mudou)
        if (categoriaMudou) {
            CategoriaCusto categoria = categoriasCustoRepository.findById(request.getCategoriaCustoId())
                    .orElseThrow(() -> new EntityNotFoundException("Categoria de custo não encontrada"));
            lancamento.setCategoriaCusto(categoria);
        }

        // Se houve mudança crítica, revalidar regras de orçamento
        if (obraMudou || categoriaMudou) {
            if (!orcamentoService.temOrcamento(lancamento.getObra().getId())) {
                throw new IllegalArgumentException("O orçamento da obra não está definido. Você deve criar o orçamento antes de lançar custos.");
            }

            List<Long> categoriasOrcamento = orcamentoService.getCategoriasDoOrcamento(lancamento.getObra().getId());
            if (!categoriasOrcamento.contains(lancamento.getCategoriaCusto().getId())) {
                throw new IllegalArgumentException("A categoria de custo selecionada não consta no orçamento. Você deve adicionar este item ao orçamento antes de lançar o custo.");
            }
        }

        // atualizar campos
        lancamento.setDescricao(request.getDescricao());
        lancamento.setValor(request.getValor());
        lancamento.setAnexoComprovanteUrl(request.getAnexoComprovanteUrl());
        if (request.getTipoLancamento() != null) {
            lancamento.setTipoLancamento(request.getTipoLancamento());
        }

        lancamento = lancamentosRepository.save(lancamento);
        return convertToDTO(lancamento);
    }

    @Transactional
    public void deletarLancamento(Long id) {
        if (!lancamentosRepository.existsById(id)) {
            throw new EntityNotFoundException("Lançamento não encontrado");
        }
        lancamentosRepository.deleteById(id);
    }

    private LancamentoFinanceiroDTO convertToDTO(LancamentoFinanceiro lancamento) {
        return new LancamentoFinanceiroDTO(
                lancamento.getId(),
                lancamento.getObra().getId(),
                lancamento.getObra().getNome(),
                lancamento.getCategoriaCusto().getId(),
                lancamento.getCategoriaCusto().getNome(),
                lancamento.getDescricao(),
                lancamento.getValor(),
                lancamento.getAnexoComprovanteUrl(),
                lancamento.getTipoLancamento(),
                lancamento.getUsuarioLancamento() != null ? lancamento.getUsuarioLancamento().getId() : null,
                lancamento.getUsuarioLancamento() != null ? lancamento.getUsuarioLancamento().getNome() : null,
                lancamento.getCreatedAt()
        );
    }
}