package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.dto.CreateUpdateUsuarioDTO;
import com.pucminas.ti.lumen.dto.UsuarioDTO;
import com.pucminas.ti.lumen.dto.UsuarioResponse;
import com.pucminas.ti.lumen.repository.UsuarioRepository;
import com.pucminas.ti.lumen.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(value = "/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioService usuarioService;
    
    @Autowired
    private UsuarioRepository usuarioRepository;

    // Endpoint legado - mantido para compatibilidade
    @SuppressWarnings("deprecation")
    @GetMapping(value = "/email/{email}")
    public UsuarioResponse getUserByEmail(@PathVariable String email) {
        return usuarioRepository.findByEmail(email)
                .map(user -> new UsuarioResponse(
                        user.getId(),
                        user.getNome(),
                        user.getDocumento(),
                        user.getEmail(),
                        user.getCargo(),
                        user.getEmpresa().getRazaoSocial()
                ))
                .orElse(null);
    }

    @GetMapping
    public ResponseEntity<List<UsuarioDTO>> findAll() {
        List<UsuarioDTO> usuarios = usuarioService.findAll();
        return ResponseEntity.ok(usuarios);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioDTO> findById(@PathVariable Long id) {
        UsuarioDTO usuario = usuarioService.findById(id);
        return ResponseEntity.ok(usuario);
    }

    @PostMapping
    public ResponseEntity<UsuarioDTO> create(@Valid @RequestBody CreateUpdateUsuarioDTO dto) {
        UsuarioDTO created = usuarioService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioDTO> update(@PathVariable Long id, @Valid @RequestBody CreateUpdateUsuarioDTO dto) {
        UsuarioDTO updated = usuarioService.update(id, dto);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/toggle-ativo")
    public ResponseEntity<UsuarioDTO> toggleAtivo(@PathVariable Long id) {
        UsuarioDTO updated = usuarioService.toggleAtivo(id);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        usuarioService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

