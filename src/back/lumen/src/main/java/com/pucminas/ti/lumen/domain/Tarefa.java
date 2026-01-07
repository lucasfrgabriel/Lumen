package com.pucminas.ti.lumen.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.pucminas.ti.lumen.domain.Obras.EtapaObra;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Ocorrencias.Ocorrencia;
import com.pucminas.ti.lumen.domain.enums.StatusTarefa;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@Entity
@Table(name = "tarefas")
public class Tarefa implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "obra_id")
    private Obra obra;

    @ManyToOne
    @JoinColumn(name = "etapa_obra_id")
    private EtapaObra etapaObra;

    @JsonIgnore
    @OneToMany(mappedBy = "tarefa", cascade = CascadeType.ALL)
    private List<Ocorrencia> ocorrencias;

    @NotBlank
    private String nome;

    @Column(name = "data_inicio", nullable = false)
    private LocalDate dataInicio;

    @Column(name = "data_fim", nullable = false)
    private LocalDate dataFim;

    @ManyToOne
    @JoinColumn(name = "responsavel_id")
    private Usuario usuarioResponsavel;

    @NotNull
    @Enumerated(EnumType.STRING)
    private StatusTarefa status;

    @ManyToMany
    @JoinTable(name = "dependencias_tarefas",
               joinColumns = @JoinColumn(name = "tarefa_sucessora_id"),
               inverseJoinColumns = @JoinColumn(name = "tarefa_predecessora_id"))
    @JsonIgnoreProperties("sucessoras")
    @JsonIgnore
    private Set<Tarefa> predecessoras = new HashSet<>();

    @ManyToMany(mappedBy = "predecessoras")
    @JsonIgnoreProperties("predecessoras")
    @JsonIgnore
    private Set<Tarefa> sucessoras = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "progresso", nullable = false)
    private Integer progresso = 0;
}
