package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Obras.EtapaObra;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.StatusTarefa;

import com.pucminas.ti.lumen.dto.tarefa.TarefaResponse;
import com.pucminas.ti.lumen.dto.tarefa.AtualizarTarefaDTO;
import com.pucminas.ti.lumen.dto.tarefa.CriarTarefaDTO;

import com.pucminas.ti.lumen.repository.EtapaObraRepository;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.TarefaRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;

import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class TarefaService {

    @Autowired
    private TarefaRepository tarefaRepository;

    @Autowired
    private EtapaObraRepository etapaObraRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private DependenciaService dependenciaService;

    public Tarefa findById(Long id) {
        Optional<Tarefa> obj = tarefaRepository.findById(id);
        return obj.orElseThrow(() -> new EntityNotFoundException("Tarefa não encontrada com ID: " + id));
    }

    /**
     * Deleta uma tarefa e remove todas as suas dependências de outras tarefas.
     * Garante que a tarefa a ser removida não seja mais predecessora de nenhuma outra.
     *
     * @param tarefaId O ID da tarefa a ser deletada.
     * @throws RuntimeException Se a tarefa com o ID fornecido não for encontrada.
     */
    @Transactional
    public void removerTarefa(Long tarefaId){
        Tarefa tarefa = tarefaRepository.findById(tarefaId)
                .orElseThrow(() -> new RuntimeException("Tarefa não encontrada"));

        for (Tarefa sucessora : tarefa.getSucessoras()) {
            sucessora.getPredecessoras().remove(tarefa);
            tarefaRepository.save(sucessora);
        }

        tarefa.getPredecessoras().clear();

        tarefaRepository.delete(tarefa);
    }

    /**
     * Atualiza os dados de uma tarefa existente com base nas informações fornecidas em um DTO.
     *
     * @param tarefaDto DTO contendo o ID da tarefa e os campos a serem atualizados.
     * @param obra A obra à qual a tarefa deve pertencer.
     * @throws RuntimeException Se a tarefa, etapa da obra ou usuário não forem encontrados.
     * @throws IllegalArgumentException Se a tarefa não pertencer à obra especificada.
     */
    @Transactional
    public void atualizarTarefa(AtualizarTarefaDTO tarefaDto, Obra obra){
        validarTarefaAtualizada(tarefaDto, obra);

        Tarefa tarefa = tarefaRepository.findById(tarefaDto.getId())
                .orElseThrow(() -> new RuntimeException("Tarefa não encontrada"));

        //Valida quais campos foram alterados
        if(tarefaDto.getNome()!=null){
            tarefa.setNome(tarefaDto.getNome());
        }
        if(tarefaDto.getDataInicio()!=null){
            tarefa.setDataInicio(tarefaDto.getDataInicio());
        }
        if(tarefaDto.getDataFim()!=null){
            tarefa.setDataFim(tarefaDto.getDataFim());
        }
        if(tarefaDto.getEtapaObraId()!=null){
            EtapaObra novaEtapa = etapaObraRepository.findById(tarefaDto.getEtapaObraId())
                    .orElseThrow(() -> new RuntimeException("Etapa da obra não encontrada"));

            if(!Objects.equals(novaEtapa.getObra().getId(), obra.getId())){
                throw new RuntimeException(("Etapa da obra não pertence a obra"));
            }

            tarefa.setEtapaObra(novaEtapa);
        }
        if(tarefaDto.getResponsavelId()!=null){
            Usuario usuarioResponsavel = usuarioRepository.findById(tarefaDto.getResponsavelId())
                    .orElseThrow(() -> new RuntimeException("Usuario não encontrado"));

            tarefa.setUsuarioResponsavel(usuarioResponsavel);
        }
        if(tarefaDto.getDependenciasIds()!=null){
            List<Long> dependenciasIds = tarefaDto.getDependenciasIds();
            tarefa.getPredecessoras().clear();

            for(Long dependenciaId : dependenciasIds){
                Tarefa dependenciaTarefa = tarefaRepository.findById(dependenciaId)
                        .orElseThrow(() -> new RuntimeException("Tarefa não encontrada"));

                tarefa.getPredecessoras().add(dependenciaTarefa);
            }
        }

        tarefaRepository.save(tarefa);
    }

    /**
     * Cria uma tarefa no sistema a partir de um DTO e a associa a uma obra.
     *
     * @param tarefaDto DTO (Data Transfer Object) contendo as informações para a criação da nova tarefa.
     * @param obra A entidade da obra à qual a nova tarefa será associada.
     * @throws RuntimeException Se a etapa da obra ou o usuário responsável não forem encontrados no banco de dados.
     * @throws RuntimeException Se a etapa informada no DTO não pertencer à obra fornecida.
     */
    @Transactional
    public Tarefa create(CriarTarefaDTO tarefaDto, Obra obra){
        validarNovaTarefa(tarefaDto);

        EtapaObra etapa = etapaObraRepository.findById(tarefaDto.getEtapaObraId())
                .orElseThrow(() -> new RuntimeException("Etapa da obra não encontrada"));

        Usuario usuarioResponsavel = usuarioRepository.findById(tarefaDto.getResponsavelId())
                .orElseThrow(() -> new RuntimeException("Usuario não encontrado"));

        if (!etapa.getObra().getId().equals(obra.getId())) {
            throw new RuntimeException("A etapa selecionada não pertence à obra especificada.");
        }

        Tarefa tarefa = new Tarefa();

        tarefa.setNome(tarefaDto.getNome());
        tarefa.setObra(obra);
        tarefa.setEtapaObra(etapa);
        tarefa.setUsuarioResponsavel(usuarioResponsavel);
        tarefa.setDataInicio(tarefaDto.getDataInicio());

        if(tarefaDto.getDataFim()!=null){
            tarefa.setDataFim(tarefaDto.getDataFim());
        }

        tarefa.setStatus(StatusTarefa.PENDENTE);

        return tarefaRepository.save(tarefa);
    }

    /**
     * Valida campos obrigatórios
     */
    public void validarNovaTarefa(CriarTarefaDTO tarefaDto) {
        if(tarefaDto.getNome().isBlank()) {
            throw new IllegalArgumentException("A tarefa deve conter um nome");
        }
        if(tarefaDto.getDataInicio() == null) {
            throw new IllegalArgumentException("A tarefa deve conter uma data de início");
        }
        if(tarefaDto.getDataFim() != null && dataInvalida(tarefaDto.getDataInicio(), tarefaDto.getDataFim())) {
            throw new IllegalArgumentException("Data inválida");
        }
        if(tarefaDto.getEtapaObraId() == null) {
            throw new IllegalArgumentException("A tarefa deve estar associada a uma etapa");
        }
        if(tarefaDto.getResponsavelId() == null) {
            throw new IllegalArgumentException("A tarefa deve possuir um responsavel");
        }
    }

    /**
     * Valida campos obrigatórios
     */
    private void validarTarefaAtualizada(AtualizarTarefaDTO tarefaDto, Obra obra) {
        Tarefa tarefa = findById(tarefaDto.getId());

        if(!tarefa.getObra().getId().equals(obra.getId())){
            throw new IllegalArgumentException("Tarefa não pertence a obra");
        }

        LocalDate dataInicio = tarefaDto.getDataInicio();
        LocalDate dataFim = tarefaDto.getDataFim();

        LocalDate novoInicio = (dataInicio != null) ? dataInicio : tarefa.getDataInicio();
        LocalDate novoFim = (dataFim != null) ? dataFim : tarefa.getDataFim();

        if (novoInicio != null && novoFim != null && dataInvalida(novoInicio, novoFim)) {
            throw new IllegalArgumentException("A data de início não pode ser posterior à data de fim.");
        }

        final Long tarefaId = tarefaDto.getId();
        final List<Long> novasDependenciasIds = tarefaDto.getDependenciasIds();

        if(novasDependenciasIds != null && !novasDependenciasIds.isEmpty()) {
            dependenciaService.verificarDependenciaCircular(tarefaId, novasDependenciasIds);
        }
    }

    /**
     * Verifica se o intervalo de datas é inválido, ou seja, se a data de início
     * é posterior à data de fim.
     */
    public boolean dataInvalida(LocalDate dataInicio, LocalDate dataFim) {
        return dataInicio.isAfter(dataFim);
    }

    public TarefaResponse mapToTarefaResponse(Tarefa tarefa) {
        TarefaResponse dto = new TarefaResponse();
        dto.setId(tarefa.getId());
        dto.setNome(tarefa.getNome());
        dto.setDataInicio(tarefa.getDataInicio());
        dto.setDataFim(tarefa.getDataFim());
        dto.setStatus(tarefa.getStatus());
        dto.setProgresso(tarefa.getProgresso());
        dto.setCreatedAt(tarefa.getCreatedAt());
        dto.setUpdatedAt(tarefa.getUpdatedAt());

        if (tarefa.getObra() != null) {
            dto.setObraId(tarefa.getObra().getId());
            dto.setObraNome(tarefa.getObra().getNome());
        }
        if (tarefa.getEtapaObra() != null) {
            dto.setEtapaObraId(tarefa.getEtapaObra().getId());
            dto.setEtapaObraNome(tarefa.getEtapaObra().getNome());
        }
        if (tarefa.getUsuarioResponsavel() != null) {
            dto.setResponsavelId(tarefa.getUsuarioResponsavel().getId());
            dto.setResponsavelNome(tarefa.getUsuarioResponsavel().getNome());
            dto.setResponsavelCargo(tarefa.getUsuarioResponsavel().getCargo());
        }

        return dto;
    }

    /**
     * Busca as tarefas atribuídas a um usuário em uma obra específica.
     * @param obraId ID da obra
     * @param usuarioId ID do usuário responsável
     * @return Lista de tarefas ordenadas por data de início
     * @throws EntityNotFoundException se a obra não existir
     */
    public List<TarefaResponse> findTarefasAtribuidasPorObraAndUsuario(Long obraId, Long usuarioId) {
        if (!obraRepository.existsById(obraId)) {
            throw new EntityNotFoundException("Obra não encontrada com id: " + obraId);
        }

        List<Tarefa> tarefas = tarefaRepository.findByObraIdAndUsuarioResponsavelIdOrderByDataInicio(obraId, usuarioId);
        return tarefas.stream()
                .map(this::mapToTarefaResponse)
                .toList();
    }

}
