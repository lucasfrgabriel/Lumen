package com.pucminas.ti.lumen.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pucminas.ti.lumen.domain.Financeiro.Orcamento;

public interface OrcamentosRepository extends JpaRepository<Orcamento, Long> {
    
    Optional<Orcamento> findByObraId(Long obraId);
    
    @Query("SELECT o FROM Orcamento o JOIN FETCH o.itens WHERE o.obra.id = :obraId")
    Optional<Orcamento> findByObraIdWithItens(@Param("obraId") Long obraId);

    @Query("SELECT COALESCE(SUM(i.valorOrcado), 0) FROM ItemOrcamento i WHERE i.orcamento.obra.id = :obraId")
    BigDecimal somarTotalOrcadoPorObra(@Param("obraId") Long obraId);
    
    boolean existsByObraId(Long obraId);

    // Indicador: Percentual do orçamento consumido
    @Query(value = """
        SELECT 
            ob.id as obra_id,
            ob.nome as obra_nome,
            COALESCE(SUM(io.valor_orcado), 0) as valor_orcado,
            COALESCE(SUM(lf.valor), 0) as valor_realizado
        FROM obras ob
        INNER JOIN orcamentos orc ON orc.obra_id = ob.id
        INNER JOIN itens_orcamento io ON io.orcamento_id = orc.id
        LEFT JOIN lancamentos_financeiros lf ON lf.obra_id = ob.id
        WHERE ob.id = :obraId
        GROUP BY ob.id, ob.nome
        """, nativeQuery = true)
    List<Object[]> findPercentualOrcamentoPorObra(@Param("obraId") Long obraId);

    @Query(value = """
        SELECT 
            ob.id as obra_id,
            ob.nome as obra_nome,
            COALESCE(SUM(io.valor_orcado), 0) as valor_orcado,
            COALESCE(SUM(lf.valor), 0) as valor_realizado
        FROM obras ob
        INNER JOIN orcamentos orc ON orc.obra_id = ob.id
        INNER JOIN itens_orcamento io ON io.orcamento_id = orc.id
        LEFT JOIN lancamentos_financeiros lf ON lf.obra_id = ob.id
        GROUP BY ob.id, ob.nome
        ORDER BY ob.nome
        """, nativeQuery = true)
    List<Object[]> findPercentualOrcamentoGeral();
}