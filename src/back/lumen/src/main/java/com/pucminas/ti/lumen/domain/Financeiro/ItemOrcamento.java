package com.pucminas.ti.lumen.domain.Financeiro;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@Entity
@Table(name = "itens_orcamento", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"orcamento_id", "categoria_custo_id"}))
public class ItemOrcamento implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne
    @JoinColumn(name = "orcamento_id", nullable = false)
    private Orcamento orcamento;

    @NotNull
    @ManyToOne
    @JoinColumn(name = "categoria_custo_id", nullable = false)
    private CategoriaCusto categoriaCusto;

    @NotNull
    @Positive
    @Column(name = "valor_orcado", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorOrcado;
}