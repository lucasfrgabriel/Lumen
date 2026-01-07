package com.pucminas.ti.lumen.domain.Estoque;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.TipoMovimentacao;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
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
@Table(name = "movimentacoes_estoque",
       indexes = {
           @Index(name = "idx_movimentacao_item_obra", columnList = "item_id, obra_destino_id"),
           @Index(name = "idx_movimentacao_data", columnList = "data_movimentacao")
       })
public class MovimentacaoEstoque implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne
    @JoinColumn(name = "item_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "movimentacoesEstoque"})
    private Item item;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoMovimentacao tipo;

    @NotNull
    @Positive
    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal quantidade;

    @PositiveOrZero
    @Column(name = "custo_unitario", precision = 12, scale = 2)
    private BigDecimal custoUnitario;

    @Column(name = "custo_total", precision = 12, scale = 2)
    private BigDecimal custoTotal;

    @Column(length = 500)
    private String observacoes;

    @ManyToOne
    @JoinColumn(name = "obra_destino_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Obra obraDestino;

    @ManyToOne
    @JoinColumn(name = "solicitante_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Usuario solicitante;

    @PastOrPresent
    @Column(name = "data_movimentacao", nullable = false, updatable = false)
    private LocalDateTime dataMovimentacao;

    @PositiveOrZero
    @Column(name = "quantidade_apos", precision = 10, scale = 3)
    private BigDecimal quantidadeApos;

    @PrePersist
    public void prePersist() {
        this.dataMovimentacao = LocalDateTime.now();
        
        // calcula custo total se não informado
        if (this.custoTotal == null && this.custoUnitario != null) {
            this.custoTotal = this.custoUnitario.multiply(this.quantidade);
        }
    }
}