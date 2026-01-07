package com.pucminas.ti.lumen.listener;

import com.pucminas.ti.lumen.domain.Financeiro.Orcamento;
import com.pucminas.ti.lumen.domain.Ocorrencias.Ocorrencia;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.event.OcorrenciaCriadaEvent;
import com.pucminas.ti.lumen.repository.OrcamentosRepository;
import com.pucminas.ti.lumen.service.EmailService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@Slf4j
public class OcorrenciaEventListener {
    @Autowired
    private EmailService emailService;

    @Autowired
    private OrcamentosRepository orcamentosRepository;

    /**
     * Listener para o evento de criação de nova ocorrência.
     * Quando uma nova ocorrência é criada, este método é acionado para notificar o gestor responsável pela obra associada.
     * O gestor é identificado através do orçamento vinculado à obra da ocorrência.
     */
    @EventListener
    public void handleOcorrenciaCriadaEvent(OcorrenciaCriadaEvent event) {
        log.debug("Recebido evento de nova ocorrência...");
        Ocorrencia ocorrencia = event.ocorrencia();

        if (ocorrencia == null || ocorrencia.getObra() == null) {
            log.warn("Evento de ocorrência recebido sem dados suficientes para notificar.");
            return;
        }

        Optional<Orcamento> orcamentoOpt = orcamentosRepository.findByObraId(ocorrencia.getObra().getId());

        if (orcamentoOpt.isPresent()) {
            Usuario gestor = orcamentoOpt.get().getResponsavel();
            if (gestor != null && gestor.getEmail() != null) {
                log.info("Notificando gestor ({}) sobre nova ocorrência na obra {}", gestor.getEmail(), ocorrencia.getObra().getNome());
                emailService.sendNovaOcorrenciaEmail(gestor.getEmail(), ocorrencia);
            } else {
                log.warn("Gestor da obra {} não tem email cadastrado ou não foi encontrado.", ocorrencia.getObra().getNome());
            }
        } else {
            log.warn("Nenhum orçamento (e gestor) encontrado para a obra ID {}. Email não enviado.", ocorrencia.getObra().getId());
        }
    }
}
