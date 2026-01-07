package com.pucminas.ti.lumen.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pucminas.ti.lumen.domain.Estoque.Item;

public interface ItensRepository extends JpaRepository<Item, Long> {
    
    List<Item> findByNomeContainingIgnoreCase(String nome);
    
    @Query("SELECT i FROM ItemEstoque i WHERE i.quantidadeEstoque > 0")
    Page<Item> findAllWithEstoque(Pageable pageable);
    
    @Query("SELECT i FROM ItemEstoque i WHERE i.id IN :itemIds AND i.quantidadeEstoque >= :quantidade")
    List<Item> findByIdInAndQuantidadeEstoqueGreaterThanEqual(@Param("itemIds") List<Long> itemIds, @Param("quantidade") java.math.BigDecimal quantidade);
}