package com.pucminas.ti.lumen.domain.Estoque;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
@Entity(name = "ItemEstoque")
@Table(name = "itens")
public class Item implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String codigo;

    @NotBlank
    @Column(nullable = false)
    private String nome;

    @Column(length = 500)
    private String descricao;

    @NotBlank
    @Column(nullable = false, length = 20)
    private String unidade;

    @NotBlank
    @Column(name = "unidade_medida", nullable = false, length = 20)
    private String unidadeMedida;

    @NotNull
    @PositiveOrZero
    @Column(name = "quantidade_estoque", nullable = false, precision = 10, scale = 3)
    private BigDecimal quantidadeEstoque = BigDecimal.ZERO;

    @JsonIgnore
    @OneToMany(mappedBy = "item", cascade = CascadeType.ALL)
    private Set<MovimentacaoEstoque> movimentacoesEstoque = new HashSet<>();
}