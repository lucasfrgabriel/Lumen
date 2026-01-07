package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.dto.cronograma.CronogramaDTO;
import com.pucminas.ti.lumen.dto.tarefa.AtualizarTarefaDTO;
import com.pucminas.ti.lumen.dto.tarefa.CriarTarefaDTO;
import com.pucminas.ti.lumen.dto.gantt.GanttChartDTO;
import com.pucminas.ti.lumen.dto.gantt.TaskDTO;
import com.pucminas.ti.lumen.dto.gantt.LinkDTO;

import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.TarefaRepository;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class CronogramaService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Autowired
    private ObraRepository obraRepository;

    @Autowired
    private TarefaRepository tarefaRepository;

    @Autowired
    private TarefaService tarefaService;

    public GanttChartDTO getCronograma(Long obraId) {
        Obra obra = obraRepository.findById(obraId)
                .orElseThrow(() -> new RuntimeException("Obra não encontrada"));

        List<Tarefa> tarefas = tarefaRepository.findByObraId(obraId);

        GanttChartDTO response = new GanttChartDTO();
        List<TaskDTO> tasks = new ArrayList<>();
        List<LinkDTO> links = new ArrayList<>();
        long linkId = 1;

        for (Tarefa tarefa : tarefas) {
            TaskDTO task = new TaskDTO();
            task.setId(tarefa.getId());
            task.setText(tarefa.getNome());
            task.setStart_date(tarefa.getDataInicio().format(DATE_FORMATTER));
            task.setEnd_date(tarefa.getDataFim().format(DATE_FORMATTER));
            task.setParent(tarefa.getEtapaObra().getId());
            task.setProgress(tarefa.getProgresso());
            tasks.add(task);

            for (Tarefa predecessora : tarefa.getPredecessoras()) {
                LinkDTO link = new LinkDTO();
                link.setId(linkId++);
                link.setSource(predecessora.getId());
                link.setTarget(tarefa.getId());
                links.add(link);
            }
        }

        response.setData(tasks);
        response.setLinks(links);
        return response;
    }

    
    /**
     * @param obraId
     * @param request
     * @throws RuntimeException
     */
    @Transactional
    public void processarAtualizacao(Long obraId, CronogramaDTO request) {
        Obra obra = obraRepository.findById(obraId)
                .orElseThrow(() -> new RuntimeException("Obra não encontrada"));

        List<CriarTarefaDTO> tarefasACriar = request.getTarefasACriar();
        List<AtualizarTarefaDTO> tarefasAAtualizar = request.getTarefasAAtualizar();
        List<Long> tarefasARemoverIds = request.getTarefasARemoverIds();

        for (CriarTarefaDTO tarefaDTO : tarefasACriar) {
            tarefaService.create(tarefaDTO, obra);
        }
        for(AtualizarTarefaDTO tarefaDTO : tarefasAAtualizar) {
            tarefaService.atualizarTarefa(tarefaDTO, obra);
        }
        for (Long tarefasARemoverId : tarefasARemoverIds) {
            tarefaService.removerTarefa(tarefasARemoverId);
        }
    }
}
