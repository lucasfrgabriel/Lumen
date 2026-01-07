package com.pucminas.ti.lumen.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Role;
import com.pucminas.ti.lumen.dto.RoleDTO;
import com.pucminas.ti.lumen.repository.RoleRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoleService {

    private final RoleRepository roleRepository;

    @Transactional(readOnly = true)
    public List<RoleDTO> findAll() {
        return roleRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RoleDTO findById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cargo não encontrado"));
        return toDTO(role);
    }

    @Transactional
    public RoleDTO create(RoleDTO dto) {
        if (roleRepository.existsByNome(dto.getNome())) {
            throw new RuntimeException("Já existe um cargo com este nome");
        }
        
        Role role = new Role();
        role.setName(dto.getNome()); // Preencher coluna em inglês
        role.setNome(dto.getNome()); // Preencher coluna em português
        role.setDescription(dto.getDescricao()); // Preencher coluna em inglês
        role.setDescricao(dto.getDescricao()); // Preencher coluna em português
        role.setIsSystem(false); // Cargos criados pelo usuário nunca são de sistema
        
        role = roleRepository.save(role);
        return toDTO(role);
    }

    @Transactional
    public RoleDTO update(Long id, RoleDTO dto) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cargo não encontrado"));
        
        if (role.getIsSystem()) {
            throw new RuntimeException("Cargos de sistema não podem ser editados");
        }
        
        // Verifica se o novo nome já existe em outro cargo
        if (!role.getNome().equals(dto.getNome()) && roleRepository.existsByNome(dto.getNome())) {
            throw new RuntimeException("Já existe um cargo com este nome");
        }
        
        role.setName(dto.getNome()); // Atualizar coluna em inglês
        role.setNome(dto.getNome()); // Atualizar coluna em português
        role.setDescription(dto.getDescricao()); // Atualizar coluna em inglês
        role.setDescricao(dto.getDescricao()); // Atualizar coluna em português
        
        role = roleRepository.save(role);
        return toDTO(role);
    }

    @Transactional
    public void delete(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cargo não encontrado"));
        
        if (role.getIsSystem()) {
            throw new RuntimeException("Cargos de sistema não podem ser excluídos");
        }
        
        if (!role.getUsuarios().isEmpty()) {
            throw new RuntimeException("Não é possível excluir um cargo que possui usuários vinculados");
        }
        
        roleRepository.delete(role);
    }

    private RoleDTO toDTO(Role role) {
        RoleDTO dto = new RoleDTO();
        dto.setId(role.getId());
        dto.setNome(role.getNome() != null ? role.getNome() : role.getName());
        dto.setDescricao(role.getDescricao() != null ? role.getDescricao() : role.getDescription());
        dto.setIsSystem(role.getIsSystem() != null ? role.getIsSystem() : true);
        return dto;
    }
}
