package com.pucminas.ti.lumen.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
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
import org.springframework.web.context.request.RequestContextHolder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.pucminas.ti.lumen.domain.Obras.EtapaObra;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.StatusTarefa;
import com.pucminas.ti.lumen.dto.tarefa.TarefaResponse;
import com.pucminas.ti.lumen.repository.EtapaObraRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.TarefaRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;
import com.pucminas.ti.lumen.service.TarefaService;

import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.ServletContext;

@RestController
@RequestMapping(value = "/api/tarefas")
public class TarefaController {

    @Autowired
    private TarefaRepository tarefaRepository;

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private EtapaObraRepository etapaObraRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TarefaService tarefaService;
    
    private static final Logger logger = LoggerFactory.getLogger(TarefaController.class);

    // Constructor
    public TarefaController() {
        logger.debug("TarefaController initialized");
    }

    // TESTES E DEBUG (removidos logs diretos)

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        logger.info("Test endpoint called");
        return ResponseEntity.ok("TarefaController is working!");
    }

    @GetMapping("/public-test")
    public ResponseEntity<String> publicTest() {
        logger.info("Public test endpoint called");
        return ResponseEntity.ok("Public endpoint is working!");
    }

    @PostMapping("/test-post")
    public ResponseEntity<String> testPost() {
        logger.info("Test POST endpoint called");
        return ResponseEntity.ok("POST endpoint is working!");
    }

    @PostMapping("/basic-test")
    public ResponseEntity<String> basicTest() {
        logger.info("Basic test endpoint called");
        return ResponseEntity.ok("Basic test working!");
    }

    @PostMapping("/no-body-test")
    public ResponseEntity<String> noBodyTest() {
        logger.info("No body test endpoint called");
        return ResponseEntity.ok("No body test working!");
    }
    
    /**
     * Debug endpoint to check database state
     */
    @GetMapping("/debug-db")
    public ResponseEntity<String> debugDatabase() {
        logger.debug("=== DEBUG DATABASE STATE ===");
        try {
            List<Tarefa> allTarefas = tarefaRepository.findAll();
            logger.info("Total tarefas in database: {}", allTarefas.size());
            
            StringBuilder result = new StringBuilder();
            result.append("Total tarefas: ").append(allTarefas.size()).append("\n");
            
            for (Tarefa tarefa : allTarefas) {
                result.append("Tarefa ID: ").append(tarefa.getId())
                      .append(", Nome: ").append(tarefa.getNome())
                      .append(", Obra: ").append(tarefa.getObra() != null ? tarefa.getObra().getId() : "NULL")
                      .append(", Etapa: ").append(tarefa.getEtapaObra() != null ? tarefa.getEtapaObra().getId() : "NULL")
                      .append("\n");
            }
            
            return ResponseEntity.ok(result.toString());
        } catch (Exception e) {
            logger.error("Error in debug", e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
    
    /**
     * Endpoint temporário para criar a coluna obra_id
     */
    @PostMapping("/create-obra-column")
    public ResponseEntity<String> createObraColumn() {
        logger.info("=== CREATING OBRA_ID COLUMN ===");
        try {
            // Usar EntityManager para executar SQL nativo
            jakarta.persistence.EntityManager entityManager = null;

            // Tentar obter EntityManager via ApplicationContext
            org.springframework.context.ApplicationContext context = 
                org.springframework.web.context.support.WebApplicationContextUtils.getWebApplicationContext(
                        (ServletContext) RequestContextHolder.currentRequestAttributes().getSessionMutex()
                );
            
            if (context != null) {
                entityManager = context.getBean(jakarta.persistence.EntityManager.class);
            }
            
            if (entityManager != null) {
                // Executar SQL para criar coluna
                entityManager.getTransaction().begin();
                entityManager.createNativeQuery("ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS obra_id INTEGER").executeUpdate();
                entityManager.createNativeQuery("UPDATE tarefas SET obra_id = (SELECT eo.obra_id FROM etapas_obra eo WHERE eo.id = tarefas.etapa_obra_id) WHERE etapa_obra_id IS NOT NULL AND obra_id IS NULL").executeUpdate();
                entityManager.createNativeQuery("ALTER TABLE tarefas ADD CONSTRAINT IF NOT EXISTS fk_tarefas_obra FOREIGN KEY (obra_id) REFERENCES obras(id)").executeUpdate();
                entityManager.createNativeQuery("CREATE INDEX IF NOT EXISTS idx_tarefas_obra_id ON tarefas(obra_id)").executeUpdate();
                entityManager.getTransaction().commit();
                
                return ResponseEntity.ok("Coluna obra_id criada com sucesso!");
            } else {
                return ResponseEntity.status(500).body("Não foi possível obter EntityManager");
            }
        } catch (Exception e) {
            logger.error("Erro ao criar coluna", e);
            return ResponseEntity.status(500).body("Erro: " + e.getMessage());
        }
    }

    /**
     * Debug endpoint to test task search by obra
     */
    @GetMapping("/debug-obra/{obraId}")
    public ResponseEntity<String> debugObraTasks(@PathVariable Long obraId) {
        logger.debug("=== DEBUG OBRA TASKS ===");
        logger.debug("Searching for obraId: {}", obraId);
        try {
            // Test both methods
            List<Tarefa> tarefasByObra = tarefaRepository.findByObraId(obraId);
            List<Tarefa> tarefasByEtapa = tarefaRepository.findByEtapaObraObraId(obraId);
            
            StringBuilder result = new StringBuilder();
            result.append("Obra ID: ").append(obraId).append("\n");
            result.append("Tarefas by obra_id: ").append(tarefasByObra.size()).append("\n");
            result.append("Tarefas by etapa->obra: ").append(tarefasByEtapa.size()).append("\n");
            
            result.append("\nTarefas encontradas por obra_id:\n");
            for (Tarefa tarefa : tarefasByObra) {
                result.append("- ID: ").append(tarefa.getId())
                      .append(", Nome: ").append(tarefa.getNome())
                      .append(", Obra: ").append(tarefa.getObra() != null ? tarefa.getObra().getId() : "NULL")
                      .append("\n");
            }
            
            result.append("\nTarefas encontradas por etapa->obra:\n");
            for (Tarefa tarefa : tarefasByEtapa) {
                result.append("- ID: ").append(tarefa.getId())
                      .append(", Nome: ").append(tarefa.getNome())
                      .append(", Etapa: ").append(tarefa.getEtapaObra() != null ? tarefa.getEtapaObra().getId() : "NULL")
                      .append(", Obra da Etapa: ").append(tarefa.getEtapaObra() != null && tarefa.getEtapaObra().getObra() != null ? tarefa.getEtapaObra().getObra().getId() : "NULL")
                      .append("\n");
            }
            
            return ResponseEntity.ok(result.toString());
        } catch (Exception e) {
            logger.error("Error in debug obra", e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
    
    /**
     * Test endpoint to create a simple tarefa without dependencies
     */
    @PostMapping("/test-create")
    public ResponseEntity<TarefaResponse> testCreate() {
        logger.info("Test create endpoint called");
        try {
            Tarefa tarefa = new Tarefa();
            tarefa.setNome("Tarefa de Teste");
            tarefa.setDataInicio(LocalDate.now());
            tarefa.setDataFim(LocalDate.now().plusDays(1));
            tarefa.setStatus(StatusTarefa.PENDENTE);
            tarefa.setCreatedAt(LocalDateTime.now());
            tarefa.setUpdatedAt(LocalDateTime.now());

            Tarefa saved = tarefaRepository.save(tarefa);
            logger.info("Test tarefa created successfully with id: {}", saved.getId());
            
            // Convert to DTO
            TarefaResponse response = new TarefaResponse();
            response.setId(saved.getId());
            response.setNome(saved.getNome());
            response.setDataInicio(saved.getDataInicio());
            response.setDataFim(saved.getDataFim());
            response.setStatus(saved.getStatus());
            response.setCreatedAt(saved.getCreatedAt());
            response.setUpdatedAt(saved.getUpdatedAt());
            
            return ResponseEntity.status(201).body(response);
        } catch (Exception e) {
            logger.error("Error creating test tarefa", e);
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * Test endpoint with exact same data as frontend
     */
    @PostMapping("/test-exact")
    public ResponseEntity<TarefaResponse> testExact(@RequestBody CreateTarefaRequest request) {
        logger.info("=== TEST EXACT ENDPOINT ===");
        logger.debug("Received request: {}", request);
        try {
            Tarefa tarefa = new Tarefa();
            tarefa.setNome(request.getNome());
            tarefa.setDataInicio(request.getDataInicio());
            tarefa.setCreatedAt(LocalDateTime.now());
            tarefa.setUpdatedAt(LocalDateTime.now());

            logger.debug("About to save tarefa...");
            Tarefa saved = tarefaRepository.save(tarefa);
            logger.info("Tarefa saved with id: {}", saved.getId());
            
            // Convert to DTO
            TarefaResponse response = new TarefaResponse();
            response.setId(saved.getId());
            response.setNome(saved.getNome());
            response.setDataInicio(saved.getDataInicio());
            response.setDataFim(saved.getDataFim());
            response.setStatus(saved.getStatus());
            response.setCreatedAt(saved.getCreatedAt());
            response.setUpdatedAt(saved.getUpdatedAt());
            
            return ResponseEntity.status(201).body(response);
        } catch (Exception e) {
            logger.error("Error in test exact endpoint", e);
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * Debug endpoint to test basic tarefa creation
     */
    @PostMapping("/debug-create")
    public ResponseEntity<String> debugCreate() {
        logger.info("=== DEBUG CREATE ENDPOINT ===");
        try {
            Tarefa tarefa = new Tarefa();
            tarefa.setNome("Debug Task");
            tarefa.setDataInicio(LocalDate.now());
            tarefa.setDataFim(LocalDate.now().plusDays(1));
            tarefa.setStatus(StatusTarefa.PENDENTE);
            tarefa.setCreatedAt(LocalDateTime.now());
            tarefa.setUpdatedAt(LocalDateTime.now());
            Tarefa saved = tarefaRepository.save(tarefa);
            logger.info("Debug tarefa saved with id: {}", saved.getId());

            return ResponseEntity.ok("Debug tarefa created successfully with id: " + saved.getId());
        } catch (Exception e) {
            logger.error("Error in debug create", e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
    
    /**
     * Simple endpoint to test with frontend data
     */
    @PostMapping("/simple-create")
    public ResponseEntity<String> simpleCreate(@RequestBody CreateTarefaRequest request) {
        logger.info("=== SIMPLE CREATE ENDPOINT ===");
        logger.debug("Received request: {}", request);
        try {
            Tarefa tarefa = new Tarefa();
            tarefa.setNome(request.getNome());
            tarefa.setDataInicio(request.getDataInicio());
            tarefa.setDataFim(request.getDataFim());
            tarefa.setStatus(StatusTarefa.PENDENTE);
            tarefa.setCreatedAt(LocalDateTime.now());
            tarefa.setUpdatedAt(LocalDateTime.now());

            logger.debug("About to save simple tarefa...");
            Tarefa saved = tarefaRepository.save(tarefa);
            logger.info("Simple tarefa saved with id: {}", saved.getId());
            
            return ResponseEntity.ok("Simple tarefa created successfully with id: " + saved.getId());
        } catch (Exception e) {
            logger.error("Error in simple create", e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    // CREATE

    /**
     * Cria uma nova tarefa (versão temporária sem obra_id)
     */
    @PostMapping("/temp-create")
    public ResponseEntity<TarefaResponse> tempCreate(@RequestBody CreateTarefaRequest request) {
        logger.info("=== TEMP CREATE TAREFA REQUEST ===");
        logger.debug("Nome: {}", request.getNome());
        logger.debug("Data Inicio: {}", request.getDataInicio());
        logger.debug("Data Fim: {}", request.getDataFim());
        logger.debug("ObraId: {}", request.getObraId());
        logger.debug("EtapaObraId: {}", request.getEtapaObraId());
        logger.debug("ResponsavelId: {}", request.getResponsavelId());
        logger.info("=============================");
        try {
            Tarefa tarefa = new Tarefa();
            tarefa.setNome(request.getNome());
            tarefa.setDataInicio(request.getDataInicio());
            tarefa.setDataFim(request.getDataFim());
            tarefa.setStatus(StatusTarefa.PENDENTE);
            tarefa.setCreatedAt(LocalDateTime.now());
            tarefa.setUpdatedAt(LocalDateTime.now());

            // Buscar etapa da obra (opcional)
            if (request.getEtapaObraId() != null) {
                try {
                    Optional<EtapaObra> etapa = etapaObraRepository.findById(request.getEtapaObraId());
                    if (etapa.isPresent()) {
                        tarefa.setEtapaObra(etapa.get());
                        logger.info("Etapa found: {}", etapa.get().getNome());
                    } else {
                        logger.warn("Etapa not found with id: {}, creating tarefa without etapa", request.getEtapaObraId());
                    }
                } catch (Exception e) {
                    logger.warn("Error finding etapa: {}, creating tarefa without etapa", e.getMessage());
                }
            }

            // Buscar responsável (opcional)
            if (request.getResponsavelId() != null) {
                try {
                    Optional<Usuario> responsavel = usuarioRepository.findById(request.getResponsavelId());
                    if (responsavel.isPresent()) {
                        tarefa.setUsuarioResponsavel(responsavel.get());
                        logger.info("Responsavel found: {}", responsavel.get().getNome());
                    } else {
                        logger.warn("Responsavel not found with id: {}, creating tarefa without responsavel", request.getResponsavelId());
                    }
                } catch (Exception e) {
                    logger.warn("Error finding responsavel: {}, creating tarefa without responsavel", e.getMessage());
                }
            }

            logger.debug("About to save tarefa to database...");
            Tarefa saved = tarefaRepository.save(tarefa);
            logger.info("Tarefa created successfully with id: {}", saved.getId());

            // Convert to DTO
            TarefaResponse response = new TarefaResponse();
            response.setId(saved.getId());
            response.setNome(saved.getNome());
            response.setDataInicio(saved.getDataInicio());
            response.setDataFim(saved.getDataFim());
            response.setStatus(saved.getStatus());
            response.setCreatedAt(saved.getCreatedAt());
            response.setUpdatedAt(saved.getUpdatedAt());

            if (saved.getObra() != null) {
                response.setObraId(saved.getObra().getId());
                response.setObraNome(saved.getObra().getNome());
            }

            if (saved.getEtapaObra() != null) {
                response.setEtapaObraId(saved.getEtapaObra().getId());
                response.setEtapaObraNome(saved.getEtapaObra().getNome());
            }

            if (saved.getUsuarioResponsavel() != null) {
                response.setResponsavelId(saved.getUsuarioResponsavel().getId());
                response.setResponsavelNome(saved.getUsuarioResponsavel().getNome());
                response.setResponsavelCargo(saved.getUsuarioResponsavel().getCargo());
            }

            return ResponseEntity.status(201).body(response);
        } catch (Exception e) {
            logger.error("Error creating tarefa (temp-create)", e);
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Cria uma nova tarefa
     */
    @PostMapping
    public ResponseEntity<?> create(@RequestBody CreateTarefaRequest request) {
        logger.info("=== CREATE TAREFA REQUEST ===");
        logger.debug("Nome: {}", request.getNome());
        logger.debug("Data Inicio: {}", request.getDataInicio());
        logger.debug("Data Fim: {}", request.getDataFim());
        logger.debug("ObraId: {}", request.getObraId());
        logger.debug("EtapaObraId: {}", request.getEtapaObraId());
        logger.debug("ResponsavelId: {}", request.getResponsavelId());
        logger.info("=============================");
        try {
            Tarefa tarefa = new Tarefa();
            tarefa.setNome(request.getNome());
            tarefa.setDataInicio(request.getDataInicio());
            tarefa.setDataFim(request.getDataFim());
            tarefa.setStatus(StatusTarefa.PENDENTE);
            tarefa.setCreatedAt(LocalDateTime.now());
            tarefa.setUpdatedAt(LocalDateTime.now());

            // Definir obra (obrigatório)
            Obra obra = null;
            if (request.getObraId() != null) {
                Optional<Obra> obraOpt = obraRepository.findById(request.getObraId());
                if (obraOpt.isEmpty()) {
                    logger.warn("Obra not found with id: {}", request.getObraId());
                    return ResponseEntity.badRequest().build();
                }
                obra = obraOpt.get();
                tarefa.setObra(obra);
                obra.getTarefas().add(tarefa);
                logger.info("Obra found: {}", obra.getNome());
            } else {
                logger.warn("ObraId is required but not provided");
                return ResponseEntity.badRequest().build();
            }

            // Buscar etapa da obra (opcional)
            if (request.getEtapaObraId() != null) {
                try {
                    Optional<EtapaObra> etapa = etapaObraRepository.findById(request.getEtapaObraId());
                    if (etapa.isPresent()) {
                        EtapaObra etapaObra = etapa.get();
                        // Validar se a etapa pertence à mesma obra
                        if (etapaObra.getObra() != null && !etapaObra.getObra().getId().equals(obra.getId())) {
                            logger.warn("Etapa does not belong to the specified obra");
                            return ResponseEntity.badRequest().build();
                        }
                        tarefa.setEtapaObra(etapaObra);
                        logger.info("Etapa found: {}", etapaObra.getNome());
                    } else {
                        logger.warn("Etapa not found with id: {}", request.getEtapaObraId());
                    }
                } catch (Exception e) {
                    logger.warn("Error finding etapa", e);
                }
            }

            // Buscar responsável (opcional)
            if (request.getResponsavelId() != null) {
                try {
                    Optional<Usuario> responsavel = usuarioRepository.findById(request.getResponsavelId());
                        if (responsavel.isPresent()) {
                        tarefa.setUsuarioResponsavel(responsavel.get());
                        logger.info("Responsavel found: {}", responsavel.get().getNome());
                    } else {
                        logger.warn("Responsavel not found with id: {}, creating tarefa without responsavel", request.getResponsavelId());
                    }
                } catch (Exception e) {
                    logger.warn("Error finding responsavel, creating tarefa without responsavel", e);
                }
            }

            logger.debug("About to save tarefa to database...");
            Tarefa saved = tarefaRepository.save(tarefa);
            logger.info("Tarefa created successfully with id: {}", saved.getId());

            // Convert to DTO
            TarefaResponse response = new TarefaResponse();
            response.setId(saved.getId());
            response.setNome(saved.getNome());
            response.setDataInicio(saved.getDataInicio());
            response.setDataFim(saved.getDataFim());
            response.setStatus(saved.getStatus());
            response.setCreatedAt(saved.getCreatedAt());
            response.setUpdatedAt(saved.getUpdatedAt());

            if (saved.getObra() != null) {
                response.setObraId(saved.getObra().getId());
                response.setObraNome(saved.getObra().getNome());
            }

            if (saved.getEtapaObra() != null) {
                response.setEtapaObraId(saved.getEtapaObra().getId());
                response.setEtapaObraNome(saved.getEtapaObra().getNome());
            }

            if (saved.getUsuarioResponsavel() != null) {
                response.setResponsavelId(saved.getUsuarioResponsavel().getId());
                response.setResponsavelNome(saved.getUsuarioResponsavel().getNome());
                response.setResponsavelCargo(saved.getUsuarioResponsavel().getCargo());
            }

            return ResponseEntity.status(201).body(response);
        } catch (Exception e) {
            logger.error("Error creating tarefa", e);
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao criar tarefa");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("type", e.getClass().getSimpleName());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    // READ
    /**
     * Lista todas as tarefas (com informações de obra/etapa/responsável).
     */
    @GetMapping
    public ResponseEntity<List<TarefaResponse>> findAll() {
        try {
            List<Tarefa> tarefas = tarefaRepository.findAll();
            List<TarefaResponse> resposta = tarefas.stream()
                .map(tarefaService::mapToTarefaResponse)
                .toList();
            return ResponseEntity.ok(resposta);
        } catch (Exception e) {
            logger.error("Error listing tarefas", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<TarefaResponse> findById(@PathVariable Long id){
        try {
            Tarefa obj = tarefaService.findById(id);
            TarefaResponse resposta = tarefaService.mapToTarefaResponse(obj);
            return ResponseEntity.ok().body(resposta);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Retorna as tarefas atribuídas ao usuário autenticado dentro de uma obra específica.
     * GET /api/tarefas/obra/{obraId}/usuario/{usuarioId}
     */

    
    /**
     * List all etapas for a specific obra
     */
    @GetMapping("/etapas/obra/{obraId}")
    public ResponseEntity<List<EtapaObra>> getEtapasByObraId(@PathVariable Long obraId) {
        logger.debug("Getting etapas for obraId: {}", obraId);
        try {
            List<EtapaObra> etapas = etapaObraRepository.findByObraId(obraId);
            logger.debug("Found {} etapas for obraId: {}", etapas.size(), obraId);
            return ResponseEntity.ok().body(etapas);
        } catch (Exception e) {
            logger.error("Error getting etapas for obraId: {}", obraId, e);
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * List all etapas (for debugging)
     */
    @GetMapping("/etapas")
    public ResponseEntity<List<EtapaObra>> getAllEtapas() {
        logger.debug("Getting all etapas");
        try {
            List<EtapaObra> etapas = etapaObraRepository.findAll();
            logger.debug("Found {} total etapas", etapas.size());
            return ResponseEntity.ok().body(etapas);
        } catch (Exception e) {
            logger.error("Error getting all etapas", e);
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * List all usuarios (for debugging)
     */
    @GetMapping("/usuarios")
    public ResponseEntity<List<Usuario>> getAllUsuarios() {
        logger.debug("Getting all usuarios");
        try {
            List<Usuario> usuarios = usuarioRepository.findAll();
            logger.debug("Found {} total usuarios", usuarios.size());
            return ResponseEntity.ok().body(usuarios);
        } catch (Exception e) {
            logger.error("Error getting all usuarios", e);
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Busca todas as tarefas de uma obra específica
     */
    @GetMapping("/obra/{obraId}")
    public ResponseEntity<List<TarefaResponse>> findByObraId(@PathVariable Long obraId) {
        logger.info("findByObraId called with obraId: {}", obraId);
        try {
            List<Tarefa> allTarefas = tarefaRepository.findAll();
            logger.debug("Total tarefas in database: {}", allTarefas.size());
            
            // Try both methods and use whichever works
            List<Tarefa> tarefas;
            try {
                tarefas = tarefaRepository.findByObraId(obraId);
                logger.debug("Found {} tarefas by obra_id for obraId: {}", tarefas.size(), obraId);
            } catch (Exception e) {
                logger.warn("findByObraId failed, trying findByEtapaObraObraId", e);
                tarefas = tarefaRepository.findByEtapaObraObraId(obraId);
                logger.debug("Found {} tarefas by etapa->obra for obraId: {}", tarefas.size(), obraId);
            }
            
            List<TarefaResponse> tarefaResponses = tarefas.stream().map(tarefa -> {
                return tarefaService.mapToTarefaResponse(tarefa);
            }).toList();

            return ResponseEntity.ok().body(tarefaResponses);
        } catch (Exception e) {
            logger.error("Error in findByObraId", e);
            return ResponseEntity.status(500).build();
        }
    }

    // UPDATE

    /**
     * Atualiza uma tarefa existente
     */
    @PutMapping("/{id}")
    public ResponseEntity<TarefaResponse> update(@PathVariable Long id, @RequestBody UpdateTarefaRequest request) {
        logger.info("update called with id: {}", id);
        try {
            Tarefa tarefa = tarefaRepository.findById(id)
                    .orElseThrow(() -> new EntityNotFoundException("Tarefa não encontrada id=" + id));
            tarefa.setNome(request.getNome());
            tarefa.setDataInicio(request.getDataInicio());
            tarefa.setDataFim(request.getDataFim());
            tarefa.setUpdatedAt(LocalDateTime.now());

            // Atualizar etapa se fornecida
            if (request.getEtapaObraId() != null) {
                etapaObraRepository.findById(request.getEtapaObraId())
                        .ifPresent(tarefa::setEtapaObra);
            }

            // Atualizar responsável se fornecido
            if (request.getResponsavelId() != null) {
                usuarioRepository.findById(request.getResponsavelId())
                        .ifPresent(tarefa::setUsuarioResponsavel);
            }

            Tarefa saved = tarefaRepository.save(tarefa);
            TarefaResponse responseDto = tarefaService.mapToTarefaResponse(saved);

            return ResponseEntity.ok().body(responseDto);
        } catch (Exception e) {
            logger.error("Error updating tarefa", e);
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Atualiza o progresso de uma tarefa
     */
    @PutMapping("/{id}/progresso")
    public ResponseEntity<TarefaResponse> updateProgresso(@PathVariable Long id, @RequestBody UpdateProgressoRequest request) {
        try {
            Tarefa tarefa = tarefaRepository.findById(id)
                    .orElseThrow(() -> new EntityNotFoundException("Tarefa não encontrada id=" + id));
            Integer progressoRequest = request.getProgresso();

            if (progressoRequest != null) {
                if (progressoRequest == 0) {
                    tarefa.setStatus(StatusTarefa.PENDENTE);
                } else if (progressoRequest == 100) {
                    tarefa.setStatus(StatusTarefa.CONCLUIDA);
                } else {
                    tarefa.setStatus(StatusTarefa.EM_ANDAMENTO);
                }
                tarefa.setProgresso(progressoRequest);
            } else {
                logger.warn("Progresso recebido é null para tarefa ID: {}", id);
                return ResponseEntity.badRequest().body(null);
            }

            tarefa.setUpdatedAt(LocalDateTime.now());
            Tarefa saved = tarefaRepository.save(tarefa);

            TarefaResponse responseDto = tarefaService.mapToTarefaResponse(saved);

            return ResponseEntity.ok().body(responseDto);
        } catch (Exception e) {
            logger.error("Error updating progresso", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // DELETE

    /**
     * Deleta uma tarefa
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            if (!tarefaRepository.existsById(id)) {
                return ResponseEntity.notFound().build();
            }
            tarefaService.removerTarefa(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            logger.warn("Error deleting tarefa: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            logger.error("Error deleting tarefa", e);
            return ResponseEntity.status(500).build();
        }
    }

    // DTOs
    public static class CreateTarefaRequest {
        private String nome;
        private LocalDate dataInicio;
        private LocalDate dataFim;
        private Long obraId;
        private Long etapaObraId;
        private Long responsavelId;

        // Getters and setters
        public String getNome() { return nome; }
        public void setNome(String nome) { this.nome = nome; }
        public LocalDate getDataInicio() { return dataInicio; }
        public void setDataInicio(LocalDate dataInicio) { this.dataInicio = dataInicio; }
        public LocalDate getDataFim() { return dataFim; }
        public void setDataFim(LocalDate dataFim) { this.dataFim = dataFim; }
        public Long getObraId() { return obraId; }
        public void setObraId(Long obraId) { this.obraId = obraId; }
        public Long getEtapaObraId() { return etapaObraId; }
        public void setEtapaObraId(Long etapaObraId) { this.etapaObraId = etapaObraId; }
        public Long getResponsavelId() { return responsavelId; }
        public void setResponsavelId(Long responsavelId) { this.responsavelId = responsavelId; }
    }

    public static class UpdateTarefaRequest {
        private String nome;
        private LocalDate dataInicio;
        private LocalDate dataFim;
        private Long etapaObraId;
        private Long responsavelId;

        // Getters and setters
        public String getNome() { return nome; }
        public void setNome(String nome) { this.nome = nome; }
        public LocalDate getDataInicio() { return dataInicio; }
        public void setDataInicio(LocalDate dataInicio) { this.dataInicio = dataInicio; }
        public LocalDate getDataFim() { return dataFim; }
        public void setDataFim(LocalDate dataFim) { this.dataFim = dataFim; }
        public Long getEtapaObraId() { return etapaObraId; }
        public void setEtapaObraId(Long etapaObraId) { this.etapaObraId = etapaObraId; }
        public Long getResponsavelId() { return responsavelId; }
        public void setResponsavelId(Long responsavelId) { this.responsavelId = responsavelId; }
    }

    public static class UpdateProgressoRequest {
        private Integer progresso;

        public Integer getProgresso() { return progresso; }
        public void setProgresso(Integer progresso) { this.progresso = progresso; }
    }
}
