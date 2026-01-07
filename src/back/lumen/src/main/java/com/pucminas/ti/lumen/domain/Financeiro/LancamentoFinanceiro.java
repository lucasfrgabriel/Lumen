package com.pucminas.ti.lumen.domain.Financeiro;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.domain.Usuario;
import com.pucminas.ti.lumen.domain.enums.TipoLancamento;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@Entity
@Table(name = "lancamentos_financeiros",
       indexes = {
           @Index(name = "idx_lancamento_obra_categoria", columnList = "obra_id, categoria_custo_id"),
           @Index(name = "idx_lancamento_created_at", columnList = "created_at")
       })
public class LancamentoFinanceiro implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne
    @JoinColumn(name = "obra_id", nullable = false)
    private Obra obra;

    @NotNull
    @ManyToOne
    @JoinColumn(name = "categoria_custo_id", nullable = false)
    private CategoriaCusto categoriaCusto;

    @NotBlank
    @Column(nullable = false, length = 255)
    private String descricao;

    @NotNull
    @Positive
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal valor;

    @Column(name = "anexo_comprovante_url", length = 500)
    private String anexoComprovanteUrl;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_lancamento", nullable = false)
    private TipoLancamento tipoLancamento = TipoLancamento.CUSTO_DIRETO;

    @ManyToOne
    @JoinColumn(name = "usuario_lancamento_id")
    private Usuario usuarioLancamento;

    @PastOrPresent
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}