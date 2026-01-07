package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Financeiro.LancamentoFinanceiro;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface LancamentosFinanceirosRepository extends JpaRepository<LancamentoFinanceiro, Long> {
    
    Page<LancamentoFinanceiro> findByObraIdOrderByCreatedAtDesc(Long obraId, Pageable pageable);
    
    List<LancamentoFinanceiro> findByObraId(Long obraId);

    @Query("SELECT COALESCE(SUM(lf.valor), 0) FROM LancamentoFinanceiro lf WHERE lf.obra.id = :obraId AND lf.categoriaCusto.id = :categoriaCustoId")
    BigDecimal sumValorByObraIdAndCategoriaCustoId(@Param("obraId") Long obraId, @Param("categoriaCustoId") Long categoriaCustoId);

    @Query("SELECT COALESCE(SUM(l.valor), 0) FROM LancamentoFinanceiro l WHERE l.obra.id = :obraId")
    BigDecimal somarDespesasPorObra(@Param("obraId") Long obraId);
    
    @Query("SELECT lf.categoriaCusto.id, SUM(lf.valor) " +
           "FROM LancamentoFinanceiro lf " +
           "WHERE lf.obra.id = :obraId " +
           "GROUP BY lf.categoriaCusto.id")
    List<Object[]> sumValorByObraIdGroupByCategoriaCusto(@Param("obraId") Long obraId);
}