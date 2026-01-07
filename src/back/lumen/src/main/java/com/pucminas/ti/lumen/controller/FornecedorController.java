package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.dto.fornecedor.FornecedorDTO;
import com.pucminas.ti.lumen.dto.fornecedor.FornecedorResponse;
import com.pucminas.ti.lumen.service.FornecedorService;
import jakarta.validation.Valid;
import org.hibernate.validator.constraints.br.CNPJ;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(value = "/api/fornecedores")
public class FornecedorController {

    @Autowired
    private FornecedorService fornecedorService;

    // CREATE

    @PostMapping
    public ResponseEntity<FornecedorResponse> createFornecedor(@Valid @RequestBody FornecedorDTO fornecedor){
        try {
            FornecedorResponse novoFornecedor = fornecedorService.create(fornecedor);
            return ResponseEntity.status(HttpStatus.CREATED).body(novoFornecedor);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // READ

    @GetMapping
    public ResponseEntity<List<FornecedorResponse>> findAll(){
        try {
            List<FornecedorResponse> list = fornecedorService.findAll();
            return ResponseEntity.ok().body(list);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<FornecedorResponse> findById(@PathVariable Long id){
        try {
            FornecedorResponse obj = fornecedorService.findById(id);
            return ResponseEntity.ok().body(obj);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Retorna fornecedor cujo cnpj contenha o valor informado.
     *
     * Endpoint: GET /api/fornecedores?cnpj=valor
     *
     * @param cnpj CNPJ para busca.
     * @return Fornecedor com o CNPJ correspondente.
     */
    @GetMapping(params = "cnpj")
    public ResponseEntity<FornecedorResponse> findByCnpj(@RequestParam("cnpj") @CNPJ String cnpj){
        try {
            FornecedorResponse obj = fornecedorService.findByCnpj(cnpj);
            return ResponseEntity.ok().body(obj);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
