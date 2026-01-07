package com.pucminas.ti.lumen.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pucminas.ti.lumen.domain.Obras.Obra;
import com.pucminas.ti.lumen.repository.ObraRepository;
import com.pucminas.ti.lumen.repository.UsuarioRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class ObraService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ObraRepository obraRepository;

    // --- Listar todas as obras ---
    public List<Obra> findAll() {
        return obraRepository.findAll();
    }

    // --- Buscar obra por ID ---
    public Obra findById(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("ID da obra deve ser um número positivo");
        }
        return obraRepository.findById(id).orElse(null);
    }

    // --- Buscar obra por nome ---
    public List<Obra> findByNome(String nome) {
        return obraRepository.findByNome(nome);
    }


    // --- Buscar obras por usuário ---
    @Transactional(readOnly = true)
    public Page<Obra> findObrasByUserId(Long userId, Pageable pageable) {
        if (userId == null) {
            throw new IllegalArgumentException("ID do usuário é obrigatório");
        }
        
        // Verifica se o usuário existe
        if (!usuarioRepository.existsById(userId)) {
            throw new EntityNotFoundException("Usuário não encontrado");
        }
            
        return obraRepository.findObrasByUsuarioResponsavel(userId, pageable);
    }

    // --- Criar nova obra ---
    public Obra save(Obra obra) {
        return obraRepository.save(obra);
    }

    // --- Atualizar obra existente ---
    public Obra update(Long id, Obra obraAtualizada) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("ID da obra deve ser um número positivo");
        }
        
        if (obraAtualizada == null) {
            throw new IllegalArgumentException("Dados da obra são obrigatórios");
        }
        
        Obra obraExistente = obraRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Obra não encontrada com ID: " + id));

        // Atualizar apenas os campos fornecidos (não nulos)
        if (obraAtualizada.getNome() != null && !obraAtualizada.getNome().isEmpty()) {
            obraExistente.setNome(obraAtualizada.getNome());
        }
        if (obraAtualizada.getCliente() != null) {
            obraExistente.setCliente(obraAtualizada.getCliente());
        }
        if (obraAtualizada.getTipoObra() != null) {
            obraExistente.setTipoObra(obraAtualizada.getTipoObra());
        }
        if (obraAtualizada.getStatusObra() != null) {
            obraExistente.setStatusObra(obraAtualizada.getStatusObra());
        }
        // Não permitir atualização manual de updatedAt - é atualizado automaticamente
        return obraRepository.save(obraExistente);
    }

    // --- Excluir obra ---
    public void delete(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("ID da obra deve ser um número positivo");
        }
        
        if (!obraRepository.existsById(id)) {
            throw new EntityNotFoundException("Obra não encontrada com ID: " + id);
        }
        
        obraRepository.deleteById(id);
    }
}
