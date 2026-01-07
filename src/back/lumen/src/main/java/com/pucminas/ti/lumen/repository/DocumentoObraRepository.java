package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Obras.DocumentoObra;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentoObraRepository extends JpaRepository<DocumentoObra, Long> {
  /**
	 * Busca todos os documentos associados a uma obra (por obra.id).
	 * @param obraId id da obra
	 * @return lista de documentos (pode ser vazia)
	 */
	List<DocumentoObra> findByObraId(Long obraId);
}
