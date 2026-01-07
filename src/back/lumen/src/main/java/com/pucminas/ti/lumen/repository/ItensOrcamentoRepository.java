package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Financeiro.ItemOrcamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ItensOrcamentoRepository extends JpaRepository<ItemOrcamento, Long> {
    
    List<ItemOrcamento> findByOrcamentoId(Long orcamentoId);
    
    List<ItemOrcamento> findByOrcamentoObraId(Long obraId);
    
    void deleteByOrcamentoId(Long orcamentoId);

    // Indicador: Aderência financeira por categoria
    @Query(value = """
        SELECT 
            cc.id as categoria_id,
            cc.nome as categoria_nome,
            COALESCE(SUM(io.valor_orcado), 0) as valor_orcado,
            COALESCE(SUM(lf.valor), 0) as valor_realizado
        FROM categorias_custo cc
        INNER JOIN itens_orcamento io ON io.categoria_custo_id = cc.id
        INNER JOIN orcamentos orc ON io.orcamento_id = orc.id
        LEFT JOIN lancamentos_financeiros lf ON lf.categoria_custo_id = cc.id 
            AND lf.obra_id = orc.obra_id
        WHERE orc.obra_id = :obraId
        GROUP BY cc.id, cc.nome
        ORDER BY cc.nome
        """, nativeQuery = true)
    List<Object[]> findAderenciaFinanceiraPorCategoria(@Param("obraId") Long obraId);

    @Query(value = """
        SELECT 
            cc.id as categoria_id,
            cc.nome as categoria_nome,
            COALESCE(SUM(io.valor_orcado), 0) as valor_orcado,
            COALESCE(SUM(lf.valor), 0) as valor_realizado
        FROM categorias_custo cc
        INNER JOIN itens_orcamento io ON io.categoria_custo_id = cc.id
        LEFT JOIN lancamentos_financeiros lf ON lf.categoria_custo_id = cc.id
        GROUP BY cc.id, cc.nome
        ORDER BY cc.nome
        """, nativeQuery = true)
    List<Object[]> findAderenciaFinanceiraCategoriaGeral();

    // Indicador: Soma do orçamento por obra
    @Query(value = """
        SELECT COALESCE(SUM(io.valor_orcado), 0)
        FROM itens_orcamento io
        INNER JOIN orcamentos orc ON io.orcamento_id = orc.id
        WHERE orc.obra_id = :obraId
        """, nativeQuery = true)
    java.math.BigDecimal somarOrcamentoPorObra(@Param("obraId") Long obraId);
}