package com.pucminas.ti.lumen.controller;

//import com.pucminas.ti.lumen.dto.DocumentoObraResponse;
import com.pucminas.ti.lumen.service.DocumentoObraService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Controller para endpoints relacionados a Documentos da Obra.
 */
@RestController
@RequestMapping("/api/obras/{obraId}/documentos")
public class DocumentoObraController {

    @Autowired
    private DocumentoObraService documentoObraService;
/*
    @GetMapping
    public ResponseEntity<List<DocumentoObraResponse>> listByObra(@PathVariable Long obraId) {
        List<DocumentoObraResponse> documentos = documentoObraService.findByObraId(obraId);
        return ResponseEntity.ok(documentos);
    }
*/
}
