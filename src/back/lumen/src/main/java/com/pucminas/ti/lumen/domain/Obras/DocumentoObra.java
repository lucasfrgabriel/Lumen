package com.pucminas.ti.lumen.domain.Obras;

import com.pucminas.ti.lumen.domain.Usuario;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PastOrPresent;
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
@Table(name = "documentos_obra")
public class DocumentoObra implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "obra_id")
    private Obra obra;

    @NotBlank
    @Column(name = "nome_documento")
    private String nomeDocumento;

    @NotBlank
    @Column(name = "url_arquivo")
    private String urlArquivo;

    @ManyToOne
    @JoinColumn(name = "uploaded_por_id")
    private Usuario usuario;

    @PastOrPresent
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
