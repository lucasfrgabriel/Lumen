package com.pucminas.ti.lumen.service;

import java.util.List;
import java.util.stream.Collectors;

import com.pucminas.ti.lumen.domain.Empresa;
import com.pucminas.ti.lumen.dto.empresa.CreateEmpresaRequest;
import com.pucminas.ti.lumen.dto.empresa.EmpresaResponse;
import com.pucminas.ti.lumen.repository.EmpresaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmpresaService {
    
    private final EmpresaRepository empresaRepository;
    
    public List<EmpresaResponse> getAllEmpresas() {
        return empresaRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public EmpresaResponse createEmpresa(CreateEmpresaRequest request) {
        // remover formatação do cnpj
        String cnpjLimpo = request.getCnpj().replaceAll("[^0-9]", "");
        
        // validar se o cnpj já existe
        if (empresaRepository.existsByCnpj(cnpjLimpo)) {
            throw new RuntimeException("CNPJ já está cadastrado");
        }
        
        Empresa empresa = new Empresa();
        empresa.setRazaoSocial(request.getRazaoSocial());
        empresa.setCnpj(cnpjLimpo);
        empresa.setEndereco(request.getEndereco());
        empresa.setTelefone(request.getTelefone());
        
        Empresa savedEmpresa = empresaRepository.save(empresa);
        
        return mapToResponse(savedEmpresa);
    }
    
    public EmpresaResponse getEmpresaById(Long id) {
        Empresa empresa = empresaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Empresa não encontrada"));
        return mapToResponse(empresa);
    }
    
    private EmpresaResponse mapToResponse(Empresa empresa) {
        return new EmpresaResponse(
                empresa.getId(),
                empresa.getRazaoSocial(),
                formatCnpj(empresa.getCnpj()),
                empresa.getEndereco(),
                empresa.getTelefone(),
                empresa.getAtiva()
        );
    }
    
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
