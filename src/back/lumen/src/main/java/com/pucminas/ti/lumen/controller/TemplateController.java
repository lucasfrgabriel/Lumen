package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.domain.TemplateCronograma;
import com.pucminas.ti.lumen.service.TemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(value = "/api/templates")
public class TemplateController {

    @Autowired
    private TemplateService templateService;

    @GetMapping
    public ResponseEntity<List<TemplateCronograma>> findAll() {
        List<TemplateCronograma> list = templateService.findAll();
        return ResponseEntity.ok().body(list);
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<TemplateCronograma> findById(@PathVariable Long id){
        TemplateCronograma obj = templateService.findById(id);
        return ResponseEntity.ok().body(obj);
    }
}
