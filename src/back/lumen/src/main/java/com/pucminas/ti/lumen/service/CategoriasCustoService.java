package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Financeiro.CategoriaCusto;
import com.pucminas.ti.lumen.dto.financeiro.CategoriasCustoDTO;
import com.pucminas.ti.lumen.repository.CategoriasCustoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoriasCustoService {

    @Autowired
    private CategoriasCustoRepository categoriasCustoRepository;

    @Transactional(readOnly = true)
    public List<CategoriasCustoDTO> listarTodas() {
        List<CategoriaCusto> categorias = categoriasCustoRepository.findAllByOrderByNome();
        return categorias.stream()
                .map(categoria -> new CategoriasCustoDTO(
                        categoria.getId(),
                        categoria.getNome(),
                        categoria.getDescricao()
                ))
                .collect(Collectors.toList());
    }
}