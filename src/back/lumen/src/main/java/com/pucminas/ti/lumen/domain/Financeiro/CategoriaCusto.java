package com.pucminas.ti.lumen.domain.Financeiro;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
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
@Table(name = "categorias_custo")
public class CategoriaCusto implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, unique = true)
    private String nome;

    @Column(length = 500)
    private String descricao;

    @JsonIgnore
    @OneToMany(mappedBy = "categoriaCusto", cascade = CascadeType.ALL)
    private Set<ItemOrcamento> itensOrcamento = new HashSet<>();

    @JsonIgnore
    @OneToMany(mappedBy = "categoriaCusto", cascade = CascadeType.ALL)
    private Set<LancamentoFinanceiro> lancamentosFinanceiros = new HashSet<>();
}