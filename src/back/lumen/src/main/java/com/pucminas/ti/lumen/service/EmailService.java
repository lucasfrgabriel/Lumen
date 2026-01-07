package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Ocorrencias.Ocorrencia;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Value("${spring.mail.username:noreply@lumen.com}")
    private String fromEmail;
    
    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;
    
    public void sendVerificationEmail(String toEmail, String verificationCode) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Verificação de Email - Lumen");
            message.setText(
                "Olá!\n\n" +
                "Seu código de verificação é: " + verificationCode + "\n\n" +
                "Este código expira em 24 horas.\n\n" +
                "Se você não solicitou este código, ignore este email.\n\n" +
                "Atenciosamente,\n" +
                "Equipe Lumen"
            );
            
            mailSender.send(message);
            // Dev helper: log verification code for local testing
            log.info("[DEV] Código de verificação para {}: {}", toEmail, verificationCode);
            log.info("Email de verificação enviado para: {}", toEmail);
        } catch (Exception e) {
            log.error("Erro ao enviar email de verificação para: {}", toEmail, e);
            throw new RuntimeException("Erro ao enviar email de verificação");
        }
    }
    
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Recuperação de Senha - Lumen");
            
            String resetLink = frontendUrl + "/auth/employee/new-password?token=" + resetToken;
            
            message.setText(
                "Olá!\n\n" +
                "Você solicitou a recuperação de senha.\n\n" +
                "Clique no link abaixo para redefinir sua senha:\n" +
                resetLink + "\n\n" +
                "Este link expira em 1 hora.\n\n" +
                "Se você não solicitou a recuperação de senha, ignore este email.\n\n" +
                "Atenciosamente,\n" +
                "Equipe Lumen"
            );
            
            mailSender.send(message);
            // Dev helper: log reset token and link for local testing
            log.info("[DEV] Token de reset para {}: {}", toEmail, resetToken);
            log.info("[DEV] Link de reset: {}", resetLink);
            log.info("Email de recuperação de senha enviado para: {}", toEmail);
        } catch (Exception e) {
            log.error("Erro ao enviar email de recuperação de senha para: {}", toEmail, e);
            throw new RuntimeException("Erro ao enviar email de recuperação de senha");
        }
    }

    @Async
    public void sendNovaOcorrenciaEmail(String toEmail, Ocorrencia ocorrencia) {
        if (toEmail == null || toEmail.isBlank()) {
            log.warn("Tentativa de enviar email de ocorrência sem destinatário (Gestor não encontrado?) para Obra ID: {}", ocorrencia.getObra().getId());
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Nova Ocorrência Registrada na Obra: " + ocorrencia.getObra().getNome());

            String obraLink = frontendUrl + "/obras/" + ocorrencia.getObra().getId() + "/dashboard";

            message.setText(
                    "Olá Gestor,\n\n" +
                            "Uma nova ocorrência foi registrada na obra: " + ocorrencia.getObra().getNome() + "\n\n" +
                            "--- Detalhes da Ocorrência ---\n" +
                            "Tipo: " + ocorrencia.getTipoOcorrencia().name() + "\n" +
                            "Nível de Urgência: " + ocorrencia.getNivelUrgencia().name() + "\n" +
                            "Status: " + ocorrencia.getStatus() + "\n" +
                            "Reportado por: " + ocorrencia.getUsuario().getNome() + "\n" +
                            "Descrição: " + ocorrencia.getDescricao() + "\n\n" +
                            "Acesse a obra para mais detalhes:\n" +
                            obraLink + "\n\n" +
                            "Atenciosamente,\n" +
                            "Equipe Lumen"
            );

            mailSender.send(message);
            log.info("Email de nova ocorrência enviado para: {}", toEmail);
        } catch (Exception e) {
            log.error("Erro ao enviar email de nova ocorrência para: {}", toEmail, e);
        }
    }
}
