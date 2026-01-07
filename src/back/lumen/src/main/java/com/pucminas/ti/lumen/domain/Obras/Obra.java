package com.pucminas.ti.lumen.domain.Obras;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.pucminas.ti.lumen.domain.Cliente;
import com.pucminas.ti.lumen.domain.Ocorrencias.Ocorrencia;
import com.pucminas.ti.lumen.domain.Tarefa;
import com.pucminas.ti.lumen.domain.enums.StatusObra;
import com.pucminas.ti.lumen.domain.enums.TipoObra;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PastOrPresent;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@Entity
@Table(name = "obras")
public class Obra implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String nome;

    @ManyToOne
    @JoinColumn(name = "cliente_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Cliente cliente;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_obra", nullable = false)
    private TipoObra tipoObra;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_obra", nullable = false)
    private StatusObra statusObra;

    @Column(name = "data_inicio")
    private LocalDate dataInicio;

    @Column(name = "data_fim")
    private LocalDate dataFim;

    @Column(name = "orcamento", precision = 15, scale = 2)
    private BigDecimal orcamento;

    @Column(name = "descricao", columnDefinition = "TEXT")
    private String descricao;

    @JsonIgnore
    @OneToMany(mappedBy = "obra", cascade = CascadeType.ALL)
    private Set<DocumentoObra> documentos = new HashSet<>();

    @JsonIgnore
    @OneToMany(mappedBy = "obra", cascade = CascadeType.ALL)
    private Set<EtapaObra> etapas = new HashSet<>();

    @JsonIgnore
    @OneToMany(mappedBy = "obra", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Tarefa> tarefas = new HashSet<>();

    @JsonIgnore
    @OneToMany(mappedBy = "obra", cascade = CascadeType.ALL)
    private Set<Ocorrencia> ocorrencias = new HashSet<>();

    @PastOrPresent
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PastOrPresent
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}