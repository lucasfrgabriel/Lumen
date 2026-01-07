package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<Usuario> findByCodigoVerificacao(String codigoVerificacao);
    Optional<Usuario> findByTokenResetSenha(String tokenResetSenha);
}