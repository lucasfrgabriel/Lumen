package com.pucminas.ti.lumen.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.pucminas.ti.lumen.domain.IndicadorTarefa;

import java.util.List;
import java.util.Optional;

public interface IndicadorTarefaRepository extends JpaRepository<IndicadorTarefa, Long> {
    
    Optional<IndicadorTarefa> findByObraId(Long obraId);
    
    @Query(value = """
        SELECT 
            COUNT(*) as total_tarefas,
            COUNT(CASE WHEN status = 'CONCLUIDA' THEN 1 END) as tarefas_concluidas,
            COUNT(CASE WHEN status = 'CONCLUIDA' AND updated_at::date <= data_fim THEN 1 END) as tarefas_no_prazo,
            COUNT(CASE WHEN data_fim < CURRENT_DATE AND status != 'CONCLUIDA' THEN 1 END) as tarefas_atrasadas
        FROM tarefas
        WHERE obra_id = :obraId
        """, nativeQuery = true)
    List<Object[]> findIndicadoresPorObra(@Param("obraId") Long obraId);
    
    @Query(value = """
        SELECT 
            COUNT(*) as total_tarefas,
            COUNT(CASE WHEN status = 'CONCLUIDA' THEN 1 END) as tarefas_concluidas,
            COUNT(CASE WHEN status = 'CONCLUIDA' AND updated_at::date <= data_fim THEN 1 END) as tarefas_no_prazo,
            COUNT(CASE WHEN data_fim < CURRENT_DATE AND status != 'CONCLUIDA' THEN 1 END) as tarefas_atrasadas
        FROM tarefas
        """, nativeQuery = true)
    List<Object[]> findIndicadoresGerais();
}