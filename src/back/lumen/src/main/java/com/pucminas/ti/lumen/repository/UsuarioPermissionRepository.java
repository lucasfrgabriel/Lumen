package com.pucminas.ti.lumen.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pucminas.ti.lumen.domain.UsuarioPermission;

public interface UsuarioPermissionRepository extends JpaRepository<UsuarioPermission, Long> {
    List<UsuarioPermission> findByUsuarioId(Long usuarioId);
    void deleteByUsuarioId(Long usuarioId);
}
