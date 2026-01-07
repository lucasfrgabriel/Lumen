package com.pucminas.ti.lumen.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.domain.Cliente;
import com.pucminas.ti.lumen.service.ClienteService;

@RestController
@RequestMapping(value = "/clientes")
public class ClienteController {
    
    private static final Logger logger = LoggerFactory.getLogger(ClienteController.class);

    @Autowired
    private ClienteService clienteService;

    /**
     * Cria um novo Cliente no sistema.
     * 
     * Endpoint: POST /clientes
     * Corpo da requisição: JSON representando o cliente
     * 
     * @param cliente Objeto do cliente recebido no corpo da requisição.
     * @return 201 Created com o Cliente criado.
     */
    @PostMapping
    public ResponseEntity<?> create(@RequestBody Cliente cliente) {
        if (cliente == null) {
            logger.warn("Tentativa de criar cliente com dados nulos");
            return ResponseEntity.badRequest().body("Dados do cliente são obrigatórios");
        }
        
        try {
            logger.info("Criando novo cliente");
            Cliente saved = clienteService.save(cliente);
            logger.info("Cliente criado com sucesso. ID: {}", saved.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação ao criar cliente: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Erro de validação: " + e.getMessage());
        } catch (Exception e) {
            logger.error("Erro ao criar cliente", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao criar cliente");
        }
    }

    @GetMapping
    public ResponseEntity<?> findAll() {
        try {
            logger.info("Listando todos os clientes");
            List<Cliente> list = clienteService.findAll();
            return ResponseEntity.ok().body(list);
        } catch (Exception e) {
            logger.error("Erro ao listar clientes", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao listar clientes");
        }
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<?> findById(@PathVariable Long id){
        if (id == null || id <= 0) {
            logger.warn("Tentativa de buscar cliente com ID inválido: {}", id);
            return ResponseEntity.badRequest().body("ID do cliente deve ser um número positivo");
        }
        
        try {
            Cliente obj = clienteService.findById(id);
            if (obj == null) {
                logger.info("Cliente não encontrado. ID: {}", id);
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok().body(obj);
        } catch (Exception e) {
            logger.error("Erro ao buscar cliente por ID: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao buscar cliente");
        }
    }

    @GetMapping(params = "nome")
    public ResponseEntity<?> findByNome(@RequestParam("nome") String nome){
        if (nome == null || nome.trim().isEmpty()) {
            logger.warn("Tentativa de buscar cliente com nome vazio");
            return ResponseEntity.badRequest().body("Nome do cliente é obrigatório");
        }
        
        try {
            logger.info("Buscando cliente por nome: {}", nome);
            Cliente obj = clienteService.findByNome(nome);
            if (obj == null) {
                logger.info("Cliente não encontrado com nome: {}", nome);
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok().body(obj);
        } catch (Exception e) {
            logger.error("Erro ao buscar cliente por nome: {}", nome, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao buscar cliente");
        }
    }
}
