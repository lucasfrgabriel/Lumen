package com.pucminas.ti.lumen.service;

// import com.pucminas.ti.lumen.dto.DocumentoObraResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pucminas.ti.lumen.repository.DocumentoObraRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;

@Service
public class DocumentoObraService {

    @Autowired
    private DocumentoObraRepository documentoObraRepository;

    @Autowired
    private ObraRepository obraRepository;
    /**
     * Retorna a lista de documentos associados a uma obra.
     * @param obraId id da obra
     * @return lista de DocumentoObraResponse (pode ser vazia)
     * @throws ResponseStatusException 404 se a obra não existir
     */
    /*
    public List<DocumentoObraResponse> findByObraId(Long obraId) {
        boolean exists = obraRepository.existsById(obraId);
        if (!exists) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Obra não encontrada");
        }

        List<DocumentoObra> documentos = documentoObraRepository.findByObraId(obraId);

        return documentos.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private DocumentoObraResponse mapToResponse(DocumentoObra doc) {
        return new DocumentoObraResponse(doc.getId(), doc.getNomeDocumento(), doc.getUrlArquivo());
    }
    */
}
