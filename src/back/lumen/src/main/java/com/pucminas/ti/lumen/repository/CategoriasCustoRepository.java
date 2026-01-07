package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Financeiro.CategoriaCusto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoriasCustoRepository extends JpaRepository<CategoriaCusto, Long> {
    
    Optional<CategoriaCusto> findByNome(String nome);
    
    List<CategoriaCusto> findAllByOrderByNome();
}