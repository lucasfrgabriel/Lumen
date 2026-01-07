package com.pucminas.ti.lumen.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pucminas.ti.lumen.domain.Obras.Obra;

public interface ObraRepository extends JpaRepository<Obra, Long> {
    
    @Query("SELECT DISTINCT o FROM Obra o " +
           "JOIN o.etapas e " +
           "JOIN e.tarefas t " +
            "WHERE t.usuarioResponsavel.id = :usuarioId")
    Page<Obra> findObrasByUsuarioResponsavel(@Param("usuarioId") Long usuarioId, Pageable pageable);
    List<Obra> findByNome(String nome);

    // Indicador: Percentual de obras criadas com template
    // Nota: Como a tabela obras não tem relacionamento com templates_cronograma,
    // retornamos contagem de todas as obras e 0 para obras com template
    @Query(value = """
        SELECT 
            COUNT(*) as total,
            0 as com_template
        FROM obras
        """, nativeQuery = true)
    List<Object[]> findObrasComTemplate();
}