package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Estoque.MovimentacaoEstoque;
import com.pucminas.ti.lumen.domain.enums.TipoMovimentacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface MovimentacoesEstoqueRepository extends JpaRepository<MovimentacaoEstoque, Long> {
    
    List<MovimentacaoEstoque> findByItemIdOrderByDataMovimentacaoDesc(Long itemId);
    
    List<MovimentacaoEstoque> findByObraDestinoId(Long obraId);
    
    @Query("SELECT CASE " +
           "    WHEN SUM(CASE WHEN me.tipo = 'ENTRADA' THEN me.quantidade ELSE 0 END) > 0 " +
           "    THEN (SUM(CASE WHEN me.tipo = 'ENTRADA' THEN me.quantidade * me.custoUnitario ELSE 0 END) / " +
           "          SUM(CASE WHEN me.tipo = 'ENTRADA' THEN me.quantidade ELSE 0 END)) " +
           "    ELSE 0 " +
           "END " +
           "FROM MovimentacaoEstoque me WHERE me.item.id = :itemId")
    BigDecimal calcularCustoMedioPonderado(@Param("itemId") Long itemId);
    
    @Query("SELECT me.custoUnitario FROM MovimentacaoEstoque me " +
           "WHERE me.item.id = :itemId AND me.tipo = :tipo AND me.custoUnitario IS NOT NULL " +
           "ORDER BY me.dataMovimentacao DESC")
    List<BigDecimal> findUltimoCustoUnitario(@Param("itemId") Long itemId, @Param("tipo") TipoMovimentacao tipo);

    // Indicador: Giro de estoque por item
    @Query(value = """
        SELECT 
            i.id as item_id,
            i.nome as item_nome,
            COALESCE(SUM(CASE WHEN me.tipo = 'SAIDA' THEN me.quantidade ELSE 0 END), 0) as saidas,
            COALESCE(AVG(me.quantidade_apos), 0) as estoque_medio
        FROM itens i
        LEFT JOIN movimentacoes_estoque me ON me.item_id = i.id 
            AND me.data_movimentacao BETWEEN :dataInicio AND :dataFim
        GROUP BY i.id, i.nome
        HAVING SUM(CASE WHEN me.tipo = 'SAIDA' THEN me.quantidade ELSE 0 END) > 0
        ORDER BY saidas DESC
        """, nativeQuery = true)
    List<Object[]> findGiroEstoque(@Param("dataInicio") java.time.LocalDate dataInicio, 
                                   @Param("dataFim") java.time.LocalDate dataFim);

    @Query(value = """
        SELECT 
            i.id as item_id,
            i.nome as item_nome,
            COALESCE(SUM(CASE WHEN me.tipo = 'SAIDA' THEN me.quantidade ELSE 0 END), 0) as saidas,
            COALESCE(AVG(me.quantidade_apos), 0) as estoque_medio
        FROM itens i
        LEFT JOIN movimentacoes_estoque me ON me.item_id = i.id 
            AND me.data_movimentacao BETWEEN :dataInicio AND :dataFim
            AND me.obra_destino_id = :obraId
        GROUP BY i.id, i.nome
        HAVING SUM(CASE WHEN me.tipo = 'SAIDA' THEN me.quantidade ELSE 0 END) > 0
        ORDER BY saidas DESC
        """, nativeQuery = true)
    List<Object[]> findGiroEstoquePorObra(@Param("dataInicio") java.time.LocalDate dataInicio, 
                                          @Param("dataFim") java.time.LocalDate dataFim,
                                          @Param("obraId") Long obraId);
}