package com.pucminas.ti.lumen.service;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.domain.enums.StatusTarefa;
import com.pucminas.ti.lumen.repository.TarefaRepository;

@ExtendWith(MockitoExtension.class)
public class DependenciaServiceTest {

    @Mock
    private TarefaRepository tarefaRepository;

    @InjectMocks
    private DependenciaService dependenciaService;

    private Tarefa tarefaA;
    private Tarefa tarefaB;
    private Tarefa tarefaC;

    @BeforeEach
    void setUp() {
        tarefaA = new Tarefa();
        tarefaA.setId(1L);
        tarefaA.setNome("Tarefa A");
        tarefaA.setStatus(StatusTarefa.PENDENTE);
        tarefaA.setPredecessoras(new HashSet<>());
        tarefaA.setSucessoras(new HashSet<>());

        tarefaB = new Tarefa();
        tarefaB.setId(2L);
        tarefaB.setNome("Tarefa B");
        tarefaB.setStatus(StatusTarefa.PENDENTE);
        tarefaB.setPredecessoras(new HashSet<>());
        tarefaB.setSucessoras(new HashSet<>());

        tarefaC = new Tarefa();
        tarefaC.setId(3L);
        tarefaC.setNome("Tarefa C");
        tarefaC.setStatus(StatusTarefa.PENDENTE);
        tarefaC.setPredecessoras(new HashSet<>());
        tarefaC.setSucessoras(new HashSet<>());
    }

    @Test
    @DisplayName("Deve adicionar dependencia com sucesso")
    void adicionarDependenciaTest() {
        when(tarefaRepository.findById(tarefaB.getId())).thenReturn(Optional.of(tarefaB));
        when(tarefaRepository.findById(tarefaA.getId())).thenReturn(Optional.of(tarefaA));

        dependenciaService.adicionarDependencia(tarefaB.getId(), tarefaA.getId());

        assertTrue(tarefaB.getPredecessoras().contains(tarefaA), "Tarefa A deve ser predecessora da Tarefa B");
        verify(tarefaRepository, times(1)).save(tarefaB);
    }

    @Test
    @DisplayName("Deve falhar ao adicionar dependencia para si mesma (auto-referência)")
    void addDependenciaAutoReferencia() {
        Long id = 1L;

        assertThrows(IllegalArgumentException.class, () -> {
            dependenciaService.adicionarDependencia(id, id);
        });

        verify(tarefaRepository, never()).save(any(Tarefa.class));
    }

    @Test
    @DisplayName("Deve falhar ao criar um ciclo de dependencia direto (A -> B -> A)")
    void addDependenciaCircular() {
        tarefaB.getPredecessoras().add(tarefaA); // A -> B
        when(tarefaRepository.findById(tarefaA.getId())).thenReturn(Optional.of(tarefaA));
        when(tarefaRepository.findById(tarefaB.getId())).thenReturn(Optional.of(tarefaB));

        when(tarefaRepository.findAll()).thenReturn(List.of(tarefaA, tarefaB));

        assertThrows(IllegalStateException.class, () -> {
            dependenciaService.adicionarDependencia(tarefaA.getId(), tarefaB.getId());
        });
    }

    @Test
    @DisplayName("Deve falhar ao criar um ciclo de dependencia indireto longo (A -> B -> C -> A)")
    void addDependenciaCircularIndireta() {
        tarefaB.getPredecessoras().add(tarefaA);
        tarefaC.getPredecessoras().add(tarefaB);

        when(tarefaRepository.findById(tarefaA.getId())).thenReturn(Optional.of(tarefaA));
        when(tarefaRepository.findById(tarefaC.getId())).thenReturn(Optional.of(tarefaC));

        when(tarefaRepository.findAll()).thenReturn(List.of(tarefaA, tarefaB, tarefaC));

        IllegalStateException exception = assertThrows(IllegalStateException.class, () -> {
            dependenciaService.adicionarDependencia(tarefaA.getId(), tarefaC.getId());
        });

        assertEquals("Esta operação criaria uma dependência circular.", exception.getMessage());
    }


    @Test
    @DisplayName("Deve remover dependencia com sucesso")
    void removerDependencia_Sucesso() {
        tarefaB.getPredecessoras().add(tarefaA);
        when(tarefaRepository.findById(tarefaB.getId())).thenReturn(Optional.of(tarefaB));
        when(tarefaRepository.findById(tarefaA.getId())).thenReturn(Optional.of(tarefaA));

        dependenciaService.removerDependencia(tarefaB.getId(), tarefaA.getId());

        assertFalse(tarefaB.getPredecessoras().contains(tarefaA), "Tarefa A não deve mais ser predecessora da Tarefa B");
        verify(tarefaRepository, times(1)).save(tarefaB);
    }

    @Test
    @DisplayName("Deve falhar ao tentar remover uma dependencia que não existe")
    void removerDependenciaInexistente() {
        when(tarefaRepository.findById(tarefaB.getId())).thenReturn(Optional.of(tarefaB));
        when(tarefaRepository.findById(tarefaA.getId())).thenReturn(Optional.of(tarefaA));

        assertThrows(RuntimeException.class, () -> {
            dependenciaService.removerDependencia(tarefaB.getId(), tarefaA.getId());
        });

        verify(tarefaRepository, never()).save(any(Tarefa.class));
    }

}
