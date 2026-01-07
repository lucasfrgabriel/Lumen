package com.pucminas.ti.lumen.domain.Obras;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.pucminas.ti.lumen.domain.Tarefa;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@Entity
@Table(name = "etapas_obra")
public class EtapaObra implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "obra_id")
    private Obra obra;

    @NotBlank
    private String nome;

    @NotNull
    @Positive
    private int ordem;

    @JsonIgnore
    @OneToMany(mappedBy = "etapaObra", cascade = CascadeType.ALL)
    private Set<Tarefa> tarefas = new HashSet<>();
}