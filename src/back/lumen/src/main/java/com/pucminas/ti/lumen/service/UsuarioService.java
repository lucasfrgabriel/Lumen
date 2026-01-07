package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Empresa;
import com.pucminas.ti.lumen.domain.Role;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.UsuarioPermission;
import com.pucminas.ti.lumen.dto.CreateUpdateUsuarioDTO;
import com.pucminas.ti.lumen.dto.UsuarioDTO;
import com.pucminas.ti.lumen.repository.EmpresaRepository;
import com.pucminas.ti.lumen.repository.RoleRepository;
import com.pucminas.ti.lumen.repository.UsuarioPermissionRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;
    private final EmpresaRepository empresaRepository;
    private final UsuarioPermissionRepository usuarioPermissionRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UsuarioDTO> findAll() {
        return usuarioRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public UsuarioDTO findById(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado"));
        return toDTO(usuario);
    }

    @Transactional
    public UsuarioDTO create(CreateUpdateUsuarioDTO dto) {
        // Validar se email já existe
        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("E-mail já está em uso");
        }

        // Buscar role
        Role role = roleRepository.findById(dto.getRoleId())
                .orElseThrow(() -> new EntityNotFoundException("Cargo não encontrado"));

        // Buscar empresa
        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new EntityNotFoundException("Empresa não encontrada"));

        Usuario usuario = new Usuario();
        usuario.setNome(dto.getNome());
        usuario.setEmail(dto.getEmail());
        usuario.setDocumento(dto.getDocumento());
        usuario.setTipoDocumento(dto.getTipoDocumento());
        usuario.setRole(role);
        usuario.setEmpresa(empresa);
        usuario.setAtivo(Boolean.TRUE.equals(dto.getAtivo()));
        
        // Hash da senha
        if (dto.getSenha() != null && !dto.getSenha().isEmpty()) {
            usuario.setSenhaHash(passwordEncoder.encode(dto.getSenha()));
        } else {
            // Senha padrão se não fornecida
            usuario.setSenhaHash(passwordEncoder.encode("senha123"));
        }

        // Salvar usuário
        usuario = usuarioRepository.save(usuario);

        // Salvar permissões
        if (dto.getPermissions() != null && !dto.getPermissions().isEmpty()) {
            savePermissions(usuario, dto.getPermissions());
        }

        return toDTO(usuario);
    }

    @Transactional
    public UsuarioDTO update(Long id, CreateUpdateUsuarioDTO dto) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado"));

        // Validar se email já existe em outro usuário
        if (!usuario.getEmail().equals(dto.getEmail()) && usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("E-mail já está em uso");
        }

        // Buscar role
        Role role = roleRepository.findById(dto.getRoleId())
                .orElseThrow(() -> new EntityNotFoundException("Cargo não encontrado"));

        // Buscar empresa
        Empresa empresa = empresaRepository.findById(dto.getEmpresaId())
                .orElseThrow(() -> new EntityNotFoundException("Empresa não encontrada"));

        usuario.setNome(dto.getNome());
        usuario.setEmail(dto.getEmail());
        usuario.setDocumento(dto.getDocumento());
        usuario.setTipoDocumento(dto.getTipoDocumento());
        usuario.setRole(role);
        usuario.setEmpresa(empresa);
        Boolean ativo = (dto.getAtivo() != null) ? dto.getAtivo() : ((usuario.getAtivo() != null) ? usuario.getAtivo() : true);
        usuario.setAtivo(ativo);

        // Atualizar senha se fornecida
        if (dto.getSenha() != null && !dto.getSenha().isEmpty()) {
            usuario.setSenhaHash(passwordEncoder.encode(dto.getSenha()));
        }

        // Salvar usuario primeiro
        usuario = usuarioRepository.save(usuario);
        
        // Atualizar permissões após flush
        usuarioRepository.flush();
        usuarioPermissionRepository.deleteByUsuarioId(id);
        usuarioPermissionRepository.flush();
        
        if (dto.getPermissions() != null && !dto.getPermissions().isEmpty()) {
            savePermissions(usuario, dto.getPermissions());
        }

        return toDTO(usuario);
    }

    @Transactional
    public void delete(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado"));
        
        // Remover permissões
        usuarioPermissionRepository.deleteByUsuarioId(id);
        
        usuarioRepository.delete(usuario);
    }

    @Transactional
    public UsuarioDTO toggleAtivo(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado"));
        
        usuario.setAtivo(!usuario.getAtivo());
        usuario = usuarioRepository.save(usuario);
        return toDTO(usuario);
    }

    private void savePermissions(Usuario usuario, Set<String> permissions) {
        for (String permission : permissions) {
            UsuarioPermission up = new UsuarioPermission();
            up.setUsuario(usuario);
            up.setPermission(permission);
            usuarioPermissionRepository.save(up);
        }
    }

    private UsuarioDTO toDTO(Usuario usuario) {
        UsuarioDTO dto = new UsuarioDTO();
        dto.setId(usuario.getId());
        dto.setNome(usuario.getNome());
        dto.setEmail(usuario.getEmail());
        dto.setDocumento(usuario.getDocumento());
        dto.setTipoDocumento(usuario.getTipoDocumento());
        dto.setRoleId(usuario.getRole() != null ? usuario.getRole().getId() : null);
        dto.setRoleName(usuario.getRole() != null ? usuario.getRole().getNome() : null);
        dto.setEmpresaId(usuario.getEmpresa() != null ? usuario.getEmpresa().getId() : null);
        dto.setAtivo(usuario.getAtivo());
        dto.setCreatedAt(usuario.getCreatedAt());
        
        // Buscar permissões
        List<UsuarioPermission> permissions = usuarioPermissionRepository.findByUsuarioId(usuario.getId());
        Set<String> permissionStrings = permissions.stream()
                .map(UsuarioPermission::getPermission)
                .collect(Collectors.toSet());
        dto.setPermissions(permissionStrings);
        
        return dto;
    }
}
