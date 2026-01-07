package com.pucminas.ti.lumen.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pucminas.ti.lumen.domain.RequisicaoCompra;
import com.pucminas.ti.lumen.domain.enums.StatusRequisicao;

public interface RequisicaoCompraRepository extends JpaRepository<RequisicaoCompra, Long> {
    
    List<RequisicaoCompra> findByStatus(StatusRequisicao status);
    
    @Query("SELECT r FROM RequisicaoCompra r WHERE r.status = 'APROVADA' AND r.id NOT IN (SELECT o.requisicaoCompra.id FROM OrdemCompra o)")
    List<RequisicaoCompra> findAprovadasSemOrdem();

    // Indicador: Tempo médio de atendimento de RC (dias)
    @Query(value = """
        SELECT 
            AVG(EXTRACT(DAY FROM (oc.data_emissao - rc.created_at))) as tempo_medio_dias,
            COUNT(*) as total
        FROM requisicoes_compra rc
        INNER JOIN ordens_compra oc ON oc.requisicao_id = rc.id
        WHERE oc.data_emissao IS NOT NULL
        """, nativeQuery = true)
    List<Object[]> findTempoMedioAtendimento();

    @Query(value = """
        SELECT 
            AVG(EXTRACT(DAY FROM (oc.data_emissao - rc.created_at))) as tempo_medio_dias,
            COUNT(*) as total
        FROM requisicoes_compra rc
        INNER JOIN ordens_compra oc ON oc.requisicao_id = rc.id
        WHERE oc.data_emissao IS NOT NULL AND rc.obra_destino_id = :obraId
        """, nativeQuery = true)
    List<Object[]> findTempoMedioAtendimentoPorObra(@Param("obraId") Long obraId);
}
