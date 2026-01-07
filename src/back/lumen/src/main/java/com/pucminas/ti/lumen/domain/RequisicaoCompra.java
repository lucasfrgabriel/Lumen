package com.pucminas.ti.lumen.domain;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.enums.DestinoRequisicao;
import com.pucminas.ti.lumen.domain.enums.StatusRequisicao;
import com.pucminas.ti.lumen.domain.logistica.RequisicaoCompraItem;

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
import jakarta.persistence.Table;
import jakarta.validation.constraints.FutureOrPresent;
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
@Table(name =  "requisicoes_compra")
public class RequisicaoCompra implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "solicitante_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Usuario solicitante;

    @ManyToOne
    @JoinColumn(name = "obra_destino_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Obra obraDestino;

    @Column(name = "destino_requisicao", nullable = false)
    @Enumerated(EnumType.STRING)
    private DestinoRequisicao destinoRequisicao;

    @FutureOrPresent
    @Column(name = "data_necessidade", nullable = false)
    private LocalDate dataNecessidade;

    @Column(nullable = false)
    private String justificativa;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private StatusRequisicao status;

    @PastOrPresent
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "requisicaoCompra", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RequisicaoCompraItem> itens = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}
