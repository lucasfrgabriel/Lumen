package com.pucminas.ti.lumen.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pucminas.ti.lumen.domain.Fornecedor;
import com.pucminas.ti.lumen.dto.fornecedor.FornecedorDTO;
import com.pucminas.ti.lumen.dto.fornecedor.FornecedorResponse;
import com.pucminas.ti.lumen.repository.FornecedorRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class FornecedorService {

    @Autowired
    private FornecedorRepository fornecedorRepository;

    public List<FornecedorResponse> findAll() {
        List<Fornecedor> fornecedores = fornecedorRepository.findAll();

        return fornecedores.stream()
                .map(this::mapToResponse)
                .toList();
    }

    public FornecedorResponse findById(Long id) {
        Fornecedor fornecedor = fornecedorRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Fornecedor não encontrado com ID: " + id));

        return mapToResponse(fornecedor);
    }

    public FornecedorResponse findByCnpj(String cnpj) {
        Fornecedor fornecedor = fornecedorRepository.findByCnpj(cnpj)
                .orElseThrow(() -> new EntityNotFoundException("Fornecedor não encontrado com CNPJ: " + cnpj));;
        return mapToResponse(fornecedor);
    }

    public FornecedorResponse create(FornecedorDTO dto) {
        String cnpjLimpo = dto.cnpj().replaceAll("[^\\d]", "");

        if (fornecedorRepository.existsByCnpj(cnpjLimpo)) {
            throw new IllegalArgumentException("Este CNPJ já está em uso.");
        }

        Fornecedor fornecedor = new Fornecedor();
        fornecedor.setNomeFantasia(dto.nomeFantasia());
        fornecedor.setRazaoSocial(dto.razaoSocial());
        fornecedor.setCnpj(cnpjLimpo);

        Fornecedor fornecedorSalvo = fornecedorRepository.save(fornecedor);

        return mapToResponse(fornecedorSalvo);
    }

    /**
     * Converte uma entidade Fornecedor em um DTO de resposta.
     * Este método é privado e serve como um mapper
     * para formatar os dados antes de enviá-los.
     */
    private FornecedorResponse mapToResponse(Fornecedor fornecedor) {
        return new FornecedorResponse(
                fornecedor.getId(),
                fornecedor.getNomeFantasia(),
                fornecedor.getRazaoSocial(),
                formatCnpj(fornecedor.getCnpj()),
                fornecedor.getCreatedAt()
        );
    }

    /**
     * Formata um CNPJ de 14 dígitos (armazenado no banco) para o formato
     * 00.000.000/0000-00.
     */
    private String formatCnpj(String cnpj) {
        if (cnpj == null || cnpj.length() != 14 || cnpj.contains(".")) {
            return cnpj;
        }
        return cnpj.substring(0, 2) + "." +
                cnpj.substring(2, 5) + "." +
                cnpj.substring(5, 8) + "/" +
                cnpj.substring(8, 12) + "-" +
                cnpj.substring(12, 14);
    }
}
