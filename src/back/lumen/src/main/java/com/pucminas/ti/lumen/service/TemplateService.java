package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.TemplateCronograma;
import com.pucminas.ti.lumen.repository.TemplateCronogramaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TemplateService {

    @Autowired
    private TemplateCronogramaRepository templateRepository;

    public List<TemplateCronograma> findAll() {
        return templateRepository.findAll();
    }

    public TemplateCronograma findById(Long id) {
        Optional<TemplateCronograma> obj = templateRepository.findById(id);
        return obj.orElse(null);
    }
}
