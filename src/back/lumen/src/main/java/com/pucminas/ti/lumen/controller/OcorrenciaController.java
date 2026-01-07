package com.pucminas.ti.lumen.controller;

import java.net.URI;
import java.util.List;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.pucminas.ti.lumen.domain.Ocorrencias.AnexoOcorrencia;
import com.pucminas.ti.lumen.domain.Ocorrencias.Ocorrencia;
import com.pucminas.ti.lumen.dto.ocorrencia.OcorrenciaDTO;
import com.pucminas.ti.lumen.dto.ocorrencia.OcorrenciaResponse;
import com.pucminas.ti.lumen.event.OcorrenciaCriadaEvent;
import com.pucminas.ti.lumen.repository.OcorrenciaRepository;
import com.pucminas.ti.lumen.service.OcorrenciaService;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;

@RestController
@RequestMapping(value = "/api/ocorrencias")
public class OcorrenciaController {

    @Autowired
    private OcorrenciaService ocorrenciaService;

    @Autowired
    private OcorrenciaRepository ocorrenciaRepository;

    @Autowired
    private ApplicationEventPublisher eventPublisher;

    // CREATE

    @PostMapping
    public ResponseEntity<OcorrenciaResponse> create(@Valid @RequestBody OcorrenciaDTO request){
        try{
            Ocorrencia novaOcorrencia = ocorrenciaService.create(request);

            URI location = ServletUriComponentsBuilder
                    .fromCurrentRequest()
                    .path("/{id}")
                    .buildAndExpand(novaOcorrencia.getId())
                    .toUri();

            try {
                eventPublisher.publishEvent(new OcorrenciaCriadaEvent(novaOcorrencia));
            } catch (Exception e) {
                System.err.println("Falha ao publicar evento de nova ocorrência: " + e.getMessage());
            }

            OcorrenciaResponse response = ocorrenciaService.mapToOcorrenciaResponse(novaOcorrencia);
            return ResponseEntity.created(location).body(response);
        } catch (jakarta.persistence.EntityNotFoundException | IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(null);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // READ

    @GetMapping
    public ResponseEntity<List<OcorrenciaResponse>> findAll(){
        try {
            List<Ocorrencia> list = ocorrenciaService.findAll();

            List<OcorrenciaResponse> ocorrenciasResponse = list.stream()
                    .map(ocorrenciaService::mapToOcorrenciaResponse)
                    .toList();

            return ResponseEntity.ok().body(ocorrenciasResponse);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<OcorrenciaResponse> findById(@PathVariable Long id){
        try {
            Ocorrencia obj = ocorrenciaService.findById(id);
            OcorrenciaResponse response = ocorrenciaService.mapToOcorrenciaResponse(obj);
            return ResponseEntity.ok().body(response);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping(value = "/obra/{obraId}")
    public ResponseEntity<List<OcorrenciaResponse>> findByObraId(@PathVariable Long obraId){
        try{
            List<Ocorrencia> list = ocorrenciaService.findByObraId(obraId);

            List<OcorrenciaResponse> ocorrenciasResponse = list.stream()
                    .map(ocorrenciaService::mapToOcorrenciaResponse)
                    .toList();
            return ResponseEntity.ok().body(ocorrenciasResponse);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping(value = "/{id}/anexos")
    public ResponseEntity<Set<AnexoOcorrencia>> findAnexos(@PathVariable Long id){
        try {
            Ocorrencia obj = ocorrenciaService.findById(id);
            Set<AnexoOcorrencia> anexos = obj.getAnexoOcorrencias();
            return ResponseEntity.ok().body(anexos);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    // UPDATE
    @PutMapping(value = "/{id}")
    public ResponseEntity<OcorrenciaResponse> update(@PathVariable Long id, @Valid @RequestBody OcorrenciaDTO request) {
        try {
            Ocorrencia ocorrenciaSalva = ocorrenciaService.update(id, request);
            OcorrenciaResponse response = ocorrenciaService.mapToOcorrenciaResponse(ocorrenciaSalva);
            return ResponseEntity.ok(response);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // DELETE
    @DeleteMapping(value = "/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            Ocorrencia obj = ocorrenciaService.findById(id);
            ocorrenciaRepository.delete(obj);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
