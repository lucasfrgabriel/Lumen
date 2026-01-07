package com.pucminas.ti.lumen.domain;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import jakarta.persistence.*;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@Entity
@Table(name = "indicadores_tarefas")
public class IndicadorTarefa implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "obra_id", nullable = false)
    private Obra obra;

    @Column(nullable = false)
    private Long totalTarefas = 0L;

    @Column(nullable = false)
    private Long tarefasConcluidas = 0L;

    @Column(nullable = false)
    private Long tarefasNoPrazo = 0L;

    @Column(nullable = false)
    private Long tarefasAtrasadas = 0L;

    @Column(nullable = false)
    private Double percentualConclusao = 0.0;

    @Column(nullable = false)
    private Double percentualNoPrazo = 0.0;

    @Column(nullable = false)
    private Double percentualAtraso = 0.0;

    @Column(name = "data_calculo", nullable = false)
    private LocalDateTime dataCalculo;

    @PrePersist
    public void prePersist() {
        if (this.dataCalculo == null) {
            this.dataCalculo = LocalDateTime.now();
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.dataCalculo = LocalDateTime.now();
    }
}