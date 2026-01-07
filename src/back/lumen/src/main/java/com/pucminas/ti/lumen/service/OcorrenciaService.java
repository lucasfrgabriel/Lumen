package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Ocorrencias.Ocorrencia;
import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.dto.ocorrencia.OcorrenciaDTO;
import com.pucminas.ti.lumen.dto.ocorrencia.OcorrenciaResponse;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.OcorrenciaRepository;
import com.pucminas.ti.lumen.repository.TarefaRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OcorrenciaService {

    @Autowired
    private OcorrenciaRepository ocorrenciaRepository;

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TarefaRepository tarefaRepository;

    public List<Ocorrencia> findAll() {
        return ocorrenciaRepository.findAll();
    }

    public Ocorrencia findById(Long id) {
        Optional<Ocorrencia> obj = ocorrenciaRepository.findById(id);
        return obj.orElseThrow(() -> new EntityNotFoundException("Ocorrência não encontrada com ID: " + id));
    }

    public List<Ocorrencia> findByObraId(Long id) { return ocorrenciaRepository.findByObraId(id); }

    @Transactional
    public Ocorrencia create(OcorrenciaDTO dto){
        Obra obra = obraRepository.findById(dto.getObraId())
                .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada com ID: " + dto.getObraId()));

        Usuario usuario = usuarioRepository.findById(dto.getReportadoPorId())
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado com ID: " + dto.getReportadoPorId()));

        Tarefa tarefa = tarefaRepository.findById(dto.getTarefaId())
                .orElseThrow(() -> new EntityNotFoundException("Tarefa não encontrada com ID: " + dto.getTarefaId()));

        if (!tarefa.getObra().getId().equals(obra.getId())) {
            throw new IllegalArgumentException("A Tarefa informada não pertence à Obra especificada.");
        }

        Ocorrencia ocorrencia = new Ocorrencia();
        ocorrencia.setTipoOcorrencia(dto.getTipoOcorrencia());
        ocorrencia.setDescricao(dto.getDescricao());
        ocorrencia.setNivelUrgencia(dto.getNivelUrgencia());

        ocorrencia.setStatus(dto.getStatus() != null ? dto.getStatus() : "ABERTA");
        ocorrencia.setObra(obra);
        ocorrencia.setUsuario(usuario);
        ocorrencia.setTarefa(tarefa);
        ocorrencia.setCreatedAt(LocalDateTime.now());

        return ocorrenciaRepository.save(ocorrencia);
    }

    public OcorrenciaResponse mapToOcorrenciaResponse(Ocorrencia ocorrencia) {
        OcorrenciaResponse dto = new OcorrenciaResponse();
        dto.setId(ocorrencia.getId());
        dto.setTipoOcorrencia(ocorrencia.getTipoOcorrencia());
        dto.setDescricao(ocorrencia.getDescricao());
        dto.setNivelUrgencia(ocorrencia.getNivelUrgencia());
        dto.setStatus(ocorrencia.getStatus());

        if (ocorrencia.getTarefa() != null) {
            dto.setTarefaId(ocorrencia.getTarefa().getId());
        }
        if (ocorrencia.getObra() != null) {
            dto.setObraId(ocorrencia.getObra().getId());
        }
        if (ocorrencia.getUsuario() != null) {
            dto.setReportadoPorId(ocorrencia.getUsuario().getId());
        }

        return dto;
    }

    @Transactional
    public Ocorrencia update(Long id, OcorrenciaDTO dto) {
        Ocorrencia ocorrencia = findById(id);

        if(dto.getTipoOcorrencia() != null) {
            ocorrencia.setTipoOcorrencia(dto.getTipoOcorrencia());
        }

        if(dto.getDescricao() != null) {
            ocorrencia.setDescricao(dto.getDescricao());
        }

        if(dto.getNivelUrgencia() != null) {
            ocorrencia.setNivelUrgencia(dto.getNivelUrgencia());
        }

        if (dto.getStatus() != null) {
            ocorrencia.setStatus(dto.getStatus());
        }

        return ocorrenciaRepository.save(ocorrencia);
    }
}
