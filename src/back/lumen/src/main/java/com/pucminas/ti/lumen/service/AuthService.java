package com.pucminas.ti.lumen.service;

import java.time.LocalDateTime;
import java.util.Random;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Empresa;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.TipoDocumento;
import com.pucminas.ti.lumen.dto.auth.AuthResponse;
import com.pucminas.ti.lumen.dto.auth.ForgotPasswordRequest;
import com.pucminas.ti.lumen.dto.auth.LoginRequest;
import com.pucminas.ti.lumen.dto.auth.RegisterRequest;
import com.pucminas.ti.lumen.dto.auth.ResetPasswordRequest;
import com.pucminas.ti.lumen.dto.auth.VerifyCodeRequest;
import com.pucminas.ti.lumen.repository.EmpresaRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final UsuarioRepository usuarioRepository;
    private final EmpresaRepository empresaRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    
    @Transactional
    public String register(RegisterRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email já está em uso");
        }
        
        // buscar a empresa
        Empresa empresa = empresaRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Empresa não encontrada"));
        
        Usuario usuario = new Usuario();
        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setSenhaHash(passwordEncoder.encode(request.getSenha()));
        usuario.setCargo(request.getCargo());
        usuario.setTipoDocumento(TipoDocumento.valueOf(request.getTipoDocumento().toUpperCase()));
        usuario.setDocumento(request.getDocumento());
        usuario.setEmpresa(empresa);
        usuario.setEmailVerificado(true); // email verificado automaticamente
        
        usuarioRepository.save(usuario);
        
        return "Usuário registrado com sucesso!";
    }
    
    public AuthResponse login(LoginRequest request) {
        log.info("=== INÍCIO DO LOGIN (SEM JWT) ===");
        log.info("Tentativa de login para email: {}", request.getEmail());
        
        try {
            // verificar se o usuário existe
            log.info("Buscando usuário no banco de dados...");
            Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> {
                        log.error("Usuário não encontrado: {}", request.getEmail());
                        return new RuntimeException("Usuário não encontrado");
                    });
            
            log.info("Usuário encontrado: {} (ID: {})", usuario.getNome(), usuario.getId());
            
            // verificar senha diretamente
            log.info("Verificando senha...");
            if (!passwordEncoder.matches(request.getSenha(), usuario.getSenhaHash())) {
                log.error("Senha incorreta para usuário: {}", request.getEmail());
                throw new RuntimeException("Senha incorreta");
            }
            
            log.info("Login bem-sucedido para: {}", request.getEmail());
            
            // buscar permissões do usuário
            log.info("Buscando permissões do usuário...");
            java.util.List<String> permissions = usuario.getPermissions().stream()
                    .map(p -> p.getPermission())
                    .collect(java.util.stream.Collectors.toList());
            log.info("Permissões encontradas: {}", permissions);
            
            // retornar resposta sem JWT token
            AuthResponse.UserDto userDto = new AuthResponse.UserDto(
                    usuario.getId(),
                    usuario.getNome(),
                    usuario.getEmail(),
                    usuario.getCargo(),
                    permissions
            );
            
            log.info("=== FIM DO LOGIN ===");
            return new AuthResponse("NO_JWT_TOKEN", userDto); // token dummy
            
        } catch (Exception e) {
            log.error("Erro durante o login para {}: {}", request.getEmail(), e.getMessage());
            log.error("Stack trace:", e);
            throw e;
        }
    }
    
    @Transactional
    public AuthResponse verifyEmail(VerifyCodeRequest request) {
        // verificação de email desabilitada - retornar erro
        throw new RuntimeException("Verificação de email não é necessária");
    }
    
    @Transactional
    public String resendVerificationCode(ForgotPasswordRequest request) {
        // verificação de email desabilitada - retornar erro
        throw new RuntimeException("Verificação de email não é necessária");
    }
    
    @Transactional
    public String forgotPassword(ForgotPasswordRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        String resetToken = generateResetToken();
        usuario.setTokenResetSenha(resetToken);
        usuario.setTokenResetSenhaExpiraEm(LocalDateTime.now().plusHours(1));
        usuarioRepository.save(usuario);
        
        emailService.sendPasswordResetEmail(usuario.getEmail(), resetToken);
        
        return "Email de recuperação de senha enviado";
    }
    
    @Transactional
    public String resetPassword(ResetPasswordRequest request) {
        Usuario usuario = usuarioRepository.findByTokenResetSenha(request.getToken())
                .orElseThrow(() -> new RuntimeException("Token de reset inválido"));
        
        if (usuario.getTokenResetSenhaExpiraEm().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token de reset expirado");
        }
        
        usuario.setSenhaHash(passwordEncoder.encode(request.getNovaSenha()));
        usuario.setTokenResetSenha(null);
        usuario.setTokenResetSenhaExpiraEm(null);
        
        usuarioRepository.save(usuario);
        
        return "Senha alterada com sucesso";
    }
    
    private String generateVerificationCode() {
        Random random = new Random();
        return String.format("%06d", random.nextInt(1000000));
    }
    
    private String generateResetToken() {
        return java.util.UUID.randomUUID().toString();
    }
}
