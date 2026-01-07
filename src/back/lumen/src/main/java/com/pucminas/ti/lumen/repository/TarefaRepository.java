package com.pucminas.ti.lumen.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pucminas.ti.lumen.domain.Tarefa;

public interface TarefaRepository extends JpaRepository<Tarefa,Long> {
    List<Tarefa> findByEtapaObraObraId(Long obraId);
    List<Tarefa> findByObraId(Long obraId);
    List<Tarefa> findByObraIdAndUsuarioResponsavelIdOrderByDataInicio(Long obraId, Long usuarioId);

    // Indicador: Percentual de tarefas concluídas no prazo
    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN status = 'CONCLUIDA' AND updated_at::date <= data_fim THEN 1 END) as no_prazo
        FROM tarefas
        WHERE obra_id = :obraId
        """, nativeQuery = true)
    List<Object[]> findTarefasNoPrazoPorObra(@Param("obraId") Long obraId);

    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN status = 'CONCLUIDA' AND updated_at::date <= data_fim THEN 1 END) as no_prazo
        FROM tarefas
        """, nativeQuery = true)
    List<Object[]> findTarefasNoPrazoGeral();

    // Indicador: Índice de atrasos no cronograma
    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN data_fim < CURRENT_DATE AND status != 'CONCLUIDA' THEN 1 END) as atrasadas
        FROM tarefas
        WHERE obra_id = :obraId
        """, nativeQuery = true)
    List<Object[]> findTarefasAtrasadasPorObra(@Param("obraId") Long obraId);

    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN data_fim < CURRENT_DATE AND status != 'CONCLUIDA' THEN 1 END) as atrasadas
        FROM tarefas
        """, nativeQuery = true)
    List<Object[]> findTarefasAtrasadasGeral();

    // Indicador consolidado: Percentual de tarefas concluídas no prazo (com todas as métricas)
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

    // Indicador: Taxa de atualização de tarefas
    @Query(value = """
        SELECT 
            COUNT(*) as total_atribuidas,
            COUNT(CASE WHEN updated_at IS NOT NULL AND updated_at > created_at THEN 1 END) as atualizadas
        FROM tarefas
        WHERE responsavel_id IS NOT NULL
        """, nativeQuery = true)
    List<Object[]> findTaxaAtualizacaoTarefas();

    @Query(value = """
        SELECT 
            COUNT(*) as total_atribuidas,
            COUNT(CASE WHEN updated_at IS NOT NULL AND updated_at > created_at THEN 1 END) as atualizadas
        FROM tarefas
        WHERE responsavel_id IS NOT NULL AND obra_id = :obraId
        """, nativeQuery = true)
    List<Object[]> findTaxaAtualizacaoTarefasPorObra(@Param("obraId") Long obraId);

    // ============== MÉTODOS COM FILTRO DE PERÍODO ==============

    // Tarefas no prazo com filtro de período
    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN status = 'CONCLUIDA' AND updated_at::date <= data_fim THEN 1 END) as no_prazo
        FROM tarefas
        WHERE obra_id = :obraId
            AND data_inicio >= :dataInicio
            AND data_inicio <= :dataFim
        """, nativeQuery = true)
    List<Object[]> findTarefasNoPrazoPorObraPeriodo(@Param("obraId") Long obraId, 
                                                     @Param("dataInicio") LocalDate dataInicio,
                                                     @Param("dataFim") LocalDate dataFim);

    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN status = 'CONCLUIDA' AND updated_at::date <= data_fim THEN 1 END) as no_prazo
        FROM tarefas
        WHERE data_inicio >= :dataInicio
            AND data_inicio <= :dataFim
        """, nativeQuery = true)
    List<Object[]> findTarefasNoPrazoGeralPeriodo(@Param("dataInicio") LocalDate dataInicio,
                                                   @Param("dataFim") LocalDate dataFim);

    // Tarefas atrasadas com filtro de período
    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN data_fim < CURRENT_DATE AND status != 'CONCLUIDA' THEN 1 END) as atrasadas
        FROM tarefas
        WHERE obra_id = :obraId
            AND data_inicio >= :dataInicio
            AND data_inicio <= :dataFim
        """, nativeQuery = true)
    List<Object[]> findTarefasAtrasadasPorObraPeriodo(@Param("obraId") Long obraId,
                                                       @Param("dataInicio") LocalDate dataInicio,
                                                       @Param("dataFim") LocalDate dataFim);

    @Query(value = """
        SELECT 
            COUNT(*) as total,
            COUNT(CASE WHEN data_fim < CURRENT_DATE AND status != 'CONCLUIDA' THEN 1 END) as atrasadas
        FROM tarefas
        WHERE data_inicio >= :dataInicio
            AND data_inicio <= :dataFim
        """, nativeQuery = true)
    List<Object[]> findTarefasAtrasadasGeralPeriodo(@Param("dataInicio") LocalDate dataInicio,
                                                     @Param("dataFim") LocalDate dataFim);

    // Taxa de atualização com filtro de período
    @Query(value = """
        SELECT 
            COUNT(*) as total_atribuidas,
            COUNT(CASE WHEN updated_at IS NOT NULL AND updated_at > created_at THEN 1 END) as atualizadas
        FROM tarefas
        WHERE responsavel_id IS NOT NULL
            AND data_inicio >= :dataInicio
            AND data_inicio <= :dataFim
        """, nativeQuery = true)
    List<Object[]> findTaxaAtualizacaoTarefasPeriodo(@Param("dataInicio") LocalDate dataInicio,
                                                      @Param("dataFim") LocalDate dataFim);

    @Query(value = """
        SELECT 
            COUNT(*) as total_atribuidas,
            COUNT(CASE WHEN updated_at IS NOT NULL AND updated_at > created_at THEN 1 END) as atualizadas
        FROM tarefas
        WHERE responsavel_id IS NOT NULL 
            AND obra_id = :obraId
            AND data_inicio >= :dataInicio
            AND data_inicio <= :dataFim
        """, nativeQuery = true)
    List<Object[]> findTaxaAtualizacaoTarefasPorObraPeriodo(@Param("obraId") Long obraId,
                                                             @Param("dataInicio") LocalDate dataInicio,
                                                             @Param("dataFim") LocalDate dataFim);
}