package com.pucminas.ti.lumen.dto.obra;

import com.pucminas.ti.lumen.domain.Obras.Obra;

import java.time.Instant;
import java.util.Objects;

public class DocumentoObraResponseDTO{

    private Long id;
    private String nome;
    private Long clienteId;
    private String clienteNome; 
    private String tipo;
    private Instant dataCriacao;
    
    // Construtor padrão
    public DocumentoObraResponseDTO() {
    }

    /**
     * Construtor que mapeia a entidade Obra para o DTO.
     */
    public DocumentoObraResponseDTO(Obra entity) {
        this.id = entity.getId();
        this.nome = entity.getNome();
        this.tipo = entity.getTipoObra().name();
        this.dataCriacao = entity.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toInstant();

        if (entity.getCliente() != null) {
            this.clienteId = entity.getCliente().getId();
            this.clienteNome = entity.getCliente().getNome();
        }
    }

    // --- Getters e Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public String getClienteNome() { return clienteNome; }
    public void setClienteNome(String clienteNome) { this.clienteNome = clienteNome; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public Instant getDataCriacao() { return dataCriacao; }
    public void setDataCriacao(Instant dataCriacao) { this.dataCriacao = dataCriacao; }

    // --- Métodos hashCode e equals ---
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        
        DocumentoObraResponseDTO that = (DocumentoObraResponseDTO) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
