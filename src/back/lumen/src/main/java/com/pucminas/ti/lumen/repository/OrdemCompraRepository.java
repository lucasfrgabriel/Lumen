package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.OrdemCompra;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrdemCompraRepository extends JpaRepository<OrdemCompra, Long> {

    // Indicador: % de OCs entregues no prazo
    @Query(value = """
        SELECT 
            COUNT(DISTINCT oc.id) as total,
            COUNT(DISTINCT CASE 
                WHEN r.data_recebimento <= oc.data_prevista_entrega 
                THEN oc.id 
            END) as no_prazo
        FROM ordens_compra oc
        INNER JOIN recebimentos r ON r.ordem_compra_id = oc.id
        WHERE oc.data_prevista_entrega IS NOT NULL
        """, nativeQuery = true)
    List<Object[]> findOrdensEntreguesNoPrazo();

    @Query(value = """
        SELECT 
            COUNT(DISTINCT oc.id) as total,
            COUNT(DISTINCT CASE 
                WHEN r.data_recebimento <= oc.data_prevista_entrega 
                THEN oc.id 
            END) as no_prazo
        FROM ordens_compra oc
        INNER JOIN recebimentos r ON r.ordem_compra_id = oc.id
        INNER JOIN requisicoes_compra rc ON rc.id = oc.requisicao_id
        WHERE oc.data_prevista_entrega IS NOT NULL AND rc.obra_destino_id = :obraId
        """, nativeQuery = true)
    List<Object[]> findOrdensEntreguesNoPrazoPorObra(@Param("obraId") Long obraId);
}
