package com.pucminas.ti.lumen.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pucminas.ti.lumen.domain.Ocorrencias.Ocorrencia;

public interface OcorrenciaRepository extends JpaRepository<Ocorrencia, Long> {
    List<Ocorrencia> findByObraId(Long id);

    // Indicador: Índice de ocorrências por obra
    @Query(value = """
        SELECT 
            o.id as obra_id,
            o.nome as obra_nome,
            COUNT(oc.id) as total_ocorrencias
        FROM obras o
        LEFT JOIN ocorrencias oc ON oc.obra_id = o.id
        GROUP BY o.id, o.nome
        ORDER BY total_ocorrencias DESC
        """, nativeQuery = true)
    List<Object[]> findOcorrenciasPorObra();

    @Query(value = """
        SELECT 
            o.id as obra_id,
            o.nome as obra_nome,
            COUNT(oc.id) as total_ocorrencias
        FROM obras o
        LEFT JOIN ocorrencias oc ON oc.obra_id = o.id
        WHERE o.id = :obraId
        GROUP BY o.id, o.nome
        """, nativeQuery = true)
    List<Object[]> findOcorrenciasPorObraEspecifica(@Param("obraId") Long obraId);

    // ============== MÉTODOS COM FILTRO DE PERÍODO ==============

    @Query(value = """
        SELECT 
            o.id as obra_id,
            o.nome as obra_nome,
            COUNT(oc.id) as total_ocorrencias
        FROM obras o
        LEFT JOIN ocorrencias oc ON oc.obra_id = o.id 
            AND oc.created_at::date >= :dataInicio 
            AND oc.created_at::date <= :dataFim
        GROUP BY o.id, o.nome
        ORDER BY total_ocorrencias DESC
        """, nativeQuery = true)
    List<Object[]> findOcorrenciasPorObraPeriodo(@Param("dataInicio") LocalDate dataInicio,
                                                  @Param("dataFim") LocalDate dataFim);

    @Query(value = """
        SELECT 
            o.id as obra_id,
            o.nome as obra_nome,
            COUNT(oc.id) as total_ocorrencias
        FROM obras o
        LEFT JOIN ocorrencias oc ON oc.obra_id = o.id 
            AND oc.created_at::date >= :dataInicio 
            AND oc.created_at::date <= :dataFim
        WHERE o.id = :obraId
        GROUP BY o.id, o.nome
        """, nativeQuery = true)
    List<Object[]> findOcorrenciasPorObraEspecificaPeriodo(@Param("obraId") Long obraId,
                                                            @Param("dataInicio") LocalDate dataInicio,
                                                            @Param("dataFim") LocalDate dataFim);
}
