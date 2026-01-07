package com.pucminas.ti.lumen.controller;

import java.util.Collections;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.dto.tarefa.TarefaResponse;
import com.pucminas.ti.lumen.service.ObraService;
import com.pucminas.ti.lumen.service.TarefaService;

import jakarta.persistence.EntityNotFoundException;

/**
 * Controlador REST responsável por gerenciar as operações relacionadas à entidade Obra.
 * 
 * Base URL: /api/obras
 */
@RestController
@RequestMapping(value = "/api/obras")
public class ObraController {
    
    private static final Logger logger = LoggerFactory.getLogger(ObraController.class);

    @Autowired
    private ObraService obraService;
    
    @Autowired
    private TarefaService tarefaService;
   
    //  CREATE - Criar nova Obra (POST)
    

    /**
     * Cria uma nova Obra no sistema.
     * 
     * Endpoint: POST /api/obras
     * Corpo da requisição: JSON representando a obra
     * Exemplo:
     * {
     *   "nome": "Residencial Primavera",
     *   "tipoObra": "RESIDENCIAL",
     *   "statusObra": "EM_ANDAMENTO",
     *   "cliente": { "id": 1 }
     * }
     * 
     * @param obra Objeto da obra recebido no corpo da requisição.
     * @return 201 Created com a Obra criada.
     */
    @PostMapping
    public ResponseEntity<?> create(@RequestBody Obra obra) {
        if (obra == null) {
            logger.warn("Tentativa de criar obra com dados nulos");
            return ResponseEntity.badRequest().body("Dados da obra são obrigatórios");
        }
        
        if (obra.getNome() == null || obra.getNome().trim().isEmpty()) {
            logger.warn("Tentativa de criar obra sem nome");
            return ResponseEntity.badRequest().body("Nome da obra é obrigatório");
        }
        
        try {
            logger.info("Criando obra: {}", obra.getNome());
            Obra saved = obraService.save(obra);
            logger.info("Obra criada com sucesso. ID: {}", saved.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação ao criar obra: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Erro de validação: " + e.getMessage());
        } catch (Exception e) {
            logger.error("Erro ao criar obra", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao criar obra");
        }
    }

   
    //  UPDATE - Atualizar Obra (PUT)
    

    /**
     * Atualiza uma obra existente no sistema.
     * 
     * Endpoint: PUT /api/obras/{id}
     * Corpo da requisição: JSON representando a obra com os dados atualizados
     * 
     * @param id Identificador da obra a ser atualizada.
     * @param obra Objeto da obra com os dados atualizados.
     * @return 200 OK com a Obra atualizada.
     */
    @PutMapping(value = "/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Obra obra) {
        if (id == null || id <= 0) {
            logger.warn("Tentativa de atualizar obra com ID inválido: {}", id);
            return ResponseEntity.badRequest().body("ID da obra deve ser um número positivo");
        }
        
        if (obra == null) {
            logger.warn("Tentativa de atualizar obra com dados nulos");
            return ResponseEntity.badRequest().body("Dados da obra são obrigatórios");
        }
        
        if (obra.getNome() == null || obra.getNome().trim().isEmpty()) {
            logger.warn("Tentativa de atualizar obra sem nome");
            return ResponseEntity.badRequest().body("Nome da obra é obrigatório");
        }
        
        try {
            // Verifica se a obra existe
            Obra existingObra = obraService.findById(id);
            if (existingObra == null) {
                logger.info("Obra não encontrada para atualização. ID: {}", id);
                return ResponseEntity.notFound().build();
            }
            
            // Define o ID da obra para garantir que será uma atualização
            obra.setId(id);
            
            logger.info("Atualizando obra: {} (ID: {})", obra.getNome(), id);
            Obra updated = obraService.save(obra);
            logger.info("Obra atualizada com sucesso. ID: {}", updated.getId());
            return ResponseEntity.ok().body(updated);
        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação ao atualizar obra: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Erro de validação: " + e.getMessage());
        } catch (Exception e) {
            logger.error("Erro ao atualizar obra com ID: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao atualizar obra");
        }
    }

   
    //  READ - Consultar Obras (GET)
    

    /**
     * Retorna todas as obras cadastradas.
     * 
     * Endpoint: GET /api/obras
     * 
     * @return Lista de todas as obras.
     */
    @GetMapping
    public ResponseEntity<List<Obra>> findAll() {
        List<Obra> list = obraService.findAll();
        return ResponseEntity.ok().body(list);
    }

    /**
     * Retorna as tarefas atribuídas ao usuário autenticado dentro de uma obra específica.
     * GET /api/obras/{obraId}/tarefas/{usuario_id}
     */
    @GetMapping("/{obraId}/tarefas/{usuario_id}")
    public ResponseEntity<List<TarefaResponse>> findTarefasAtribuidas(
            @PathVariable Long obraId,
            @PathVariable("usuario_id") Long usuarioId) {
        try {
            // Verifica autenticação
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !auth.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            UserDetails userDetails = (UserDetails) auth.getPrincipal();
            // Garante que o usuário autenticado está pedindo suas próprias tarefas
            if (!userDetails.getUsername().equals(usuarioId.toString())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            // Busca tarefas atribuídas
            List<TarefaResponse> tarefas = tarefaService.findTarefasAtribuidasPorObraAndUsuario(obraId, usuarioId);
            return ResponseEntity.ok().body(tarefas);
        } catch (EntityNotFoundException e) {
            logger.info("Recurso não encontrado: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        } catch (Exception e) {
            logger.error("Erro ao buscar tarefas", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Retorna uma obra específica pelo ID.
     * 
     * Endpoint: GET /api/obras/{id}
     * 
     * @param id Identificador da obra.
     * @return Obra correspondente ao ID informado.
     */
    @GetMapping(value = "/{id}")
    public ResponseEntity<?> findById(@PathVariable Long id) {
        if (id == null || id <= 0) {
            logger.warn("Tentativa de buscar obra com ID inválido: {}", id);
            return ResponseEntity.badRequest().body("ID da obra deve ser um número positivo");
        }
        
        try {
            Obra obj = obraService.findById(id);
            if (obj == null) {
                logger.info("Obra não encontrada. ID: {}", id);
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok().body(obj);
        } catch (Exception e) {
            logger.error("Erro ao buscar obra por ID: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao buscar obra");
        }
    }

    /**
     * Retorna as obras cujo nome contenha o valor informado.
     * 
     * Endpoint: GET /api/obras?nome=valor
     * 
     * @param nome Nome (ou parte dele) para busca.
     * @return Lista de obras com o nome correspondente.
     */
    @GetMapping(params = "nome")
    public ResponseEntity<?> findByNome(@RequestParam("nome") String nome) {
        if (nome == null || nome.trim().isEmpty()) {
            logger.info("Buscando todas as obras");
            try {
                List<Obra> list = obraService.findAll();
                return ResponseEntity.ok().body(list);
            } catch (Exception e) {
                logger.error("Erro ao listar todas as obras", e);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao listar obras");
            }
        }
        
        try {
            logger.info("Buscando obras com nome: {}", nome);
            List<Obra> list = obraService.findByNome(nome);
            return ResponseEntity.ok().body(list);
        } catch (Exception e) {
            logger.error("Erro ao buscar obras por nome: {}", nome, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao buscar obras");
        }
    }

    /**
     * Retorna as obras associadas ao usuário (técnico de campo) através de suas tarefas atribuídas.
     * 
     * Endpoint: GET /api/obras/{userId}
     * 
     * @param userId ID do usuário
     * @param page Número da página (começa em 0)
     * @param size Tamanho da página
     * @return Lista paginada de obras com tarefas atribuídas ao usuário
     */
    @GetMapping("/usuario/{userId}")
    public ResponseEntity<?> findByUserId(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            // Validar se o usuário está autenticado e tem permissão
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !auth.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Usuário não autenticado");
            }

            // Validar se o usuário está acessando seus próprios dados
            UserDetails userDetails = (UserDetails) auth.getPrincipal();
            if (!userDetails.getUsername().equals(userId.toString())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Acesso negado");
            }

            // Criar a paginação
            Pageable pageable = PageRequest.of(page, size);
            Page<Obra> obras = obraService.findObrasByUserId(userId, pageable);

            if (obras == null || obras.isEmpty()) {
                return ResponseEntity.ok().body(Collections.emptyList());
            }

            return ResponseEntity.ok().body(obras.getContent());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erro ao buscar obras do usuário: " + e.getMessage());
        }
    }

}
