package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.exception.DependenciaCircularException;
import com.pucminas.ti.lumen.repository.TarefaRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Serviço responsável por gerenciar a lógica de dependências entre tarefas,
 * incluindo a verificação de dependências circulares.
 */
@Service
public class DependenciaService {

    @Autowired
    private TarefaRepository tarefaRepository;

    private Tarefa findById(Long id) {
        return tarefaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Tarefa não encontrada com ID: " + id));
    }

    /**
     * Adiciona uma dependência entre duas tarefas.
     */
    @Transactional
    public void adicionarDependencia(Long tarefaSucessoraId, Long tarefaPredecessoraId) {
        if (tarefaSucessoraId.equals(tarefaPredecessoraId)) {
            throw new IllegalArgumentException("Uma tarefa não pode depender de si mesma.");
        }

        Tarefa sucessora = findById(tarefaSucessoraId);
        Tarefa predecessora = findById(tarefaPredecessoraId);

        if (tarefaJaEDependente(sucessora, predecessora)) {
            throw new IllegalStateException("Esta operação criaria uma dependência circular.");
        }

        sucessora.getPredecessoras().add(predecessora);
        tarefaRepository.save(sucessora);
    }

    /**
     * Remove uma dependência existente.
     */
    @Transactional
    public void removerDependencia(Long tarefaSucessoraId, Long tarefaPredecessoraId) {
        Tarefa sucessora = findById(tarefaSucessoraId);
        Tarefa predecessora = findById(tarefaPredecessoraId);

        boolean dependenciaExistia = sucessora.getPredecessoras().remove(predecessora);

        if (!dependenciaExistia) {
            throw new RuntimeException("A dependência especificada não existe.");
        }
        tarefaRepository.save(sucessora);
    }

    /**
     * Verifica se a adição de novas dependências a uma tarefa existente criaria um ciclo.
     *
     * @param tarefaId             ID da tarefa que está sendo atualizada.
     * @param novasDependenciasIds Lista de IDs das novas tarefas predecessoras.
     */
    public void verificarDependenciaCircular(Long tarefaId, List<Long> novasDependenciasIds) {
        if (novasDependenciasIds == null || novasDependenciasIds.isEmpty()) {
            return;
        }

        Map<Long, List<Long>> grafo = carregarGrafoDeDependencias();

        for (Long novaPredecessoraId : novasDependenciasIds) {
            if (tarefaId.equals(novaPredecessoraId)) {
                throw new DependenciaCircularException(
                        String.format("Erro: A tarefa %d não pode depender de si mesma.", tarefaId)
                );
            }

            if (dfsBuscaCiclo(novaPredecessoraId, tarefaId, grafo)) {
                throw new DependenciaCircularException(
                        String.format("Erro: Dependência circular detectada ao adicionar tarefa %d como predecessora da tarefa %d.", novaPredecessoraId, tarefaId)
                );
            }
        }
    }

    /**
     * Verifica se já existe uma cadeia de dependência entre uma tarefa e seu potencial predecessor.
     * (Usado para a API de adição manual de dependência)
     * * @param tarefaAtual A tarefa que se tornaria a predecessora.
     * @param tarefaAlvo A tarefa que se tornaria a sucessora.
     * @return true se um ciclo for detectado.
     */
    public boolean tarefaJaEDependente(Tarefa tarefaAtual, Tarefa tarefaAlvo) {
        Map<Long, List<Long>> grafo = carregarGrafoDeDependencias();
        return dfsBuscaCiclo(tarefaAtual.getId(), tarefaAlvo.getId(), grafo);
    }

    /**
     * Constrói um mapa de todas as dependências de tarefas.
     * A chave é o ID da tarefa predecessora, e o valor é uma lista de IDs de tarefas sucessoras.
     * * @return Um mapa representando o grafo de dependências.
     */
    private Map<Long, List<Long>> carregarGrafoDeDependencias() {
        Map<Long, List<Long>> grafo = new HashMap<>();
        List<Tarefa> todasTarefas = tarefaRepository.findAll();

        for (Tarefa tarefa : todasTarefas) {
            grafo.putIfAbsent(tarefa.getId(), new ArrayList<>());

            for (Tarefa predecessora : tarefa.getPredecessoras()) {
                grafo.putIfAbsent(predecessora.getId(), new ArrayList<>());
                grafo.get(predecessora.getId()).add(tarefa.getId());
            }
        }
        return grafo;
    }

    /**
     * Realiza uma Busca em Profundidade (DFS) para detectar ciclos.
     *
     * @param atualId O nó (tarefa) que estamos visitando.
     * @param alvoId  O nó (tarefa) que, se encontrado, indica um ciclo.
     * @param grafo   O mapa de adjacências (Predecessora -> List<Sucessoras>).
     * @return true se o 'alvoId' for alcançável a partir do 'atualId', indicando um ciclo.
     */
    private boolean dfsBuscaCiclo(Long atualId, Long alvoId, Map<Long, List<Long>> grafo) {
        Set<Long> visitados = new HashSet<>();
        Stack<Long> stack = new Stack<>();
        stack.push(atualId);

        while (!stack.isEmpty()) {
            Long id = stack.pop();

            if (id.equals(alvoId)) {
                return true; // Ciclo detectado
            }

            if (!visitados.contains(id)) {
                visitados.add(id);
                List<Long> sucessoras = grafo.get(id);
                if (sucessoras != null) {
                    for (Long sucessoraId : sucessoras) {
                        stack.push(sucessoraId);
                    }
                }
            }
        }
        return false; // Nenhum ciclo encontrado
    }
}