package com.pucminas.ti.lumen.domain.Ocorrencias;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.NivelUrgencia;
import com.pucminas.ti.lumen.domain.enums.TipoOcorrencia;
import jakarta.persistence.*;
import jakarta.validation.constraints.PastOrPresent;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@Entity
@Table(name = "ocorrencias")
public class Ocorrencia implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tipo", nullable = false)
    @Enumerated(EnumType.STRING)
    private TipoOcorrencia tipoOcorrencia;

    private String descricao;

    @Column(name = "nivel_urgencia", nullable = false)
    @Enumerated(EnumType.STRING)
    private NivelUrgencia nivelUrgencia;

    private String status;

    @PastOrPresent
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "tarefa_id")
    private Tarefa tarefa;

    @ManyToOne
    @JoinColumn(name = "obra_id")
    private Obra obra;

    @ManyToOne
    @JoinColumn(name = "reportado_por_id")
    private Usuario usuario;

    @JsonIgnore
    @OneToMany(mappedBy = "ocorrencia", cascade = CascadeType.ALL)
    private Set<AnexoOcorrencia> anexoOcorrencias = new HashSet<>();
}
