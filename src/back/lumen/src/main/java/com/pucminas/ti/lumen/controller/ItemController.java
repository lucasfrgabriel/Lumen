package com.pucminas.ti.lumen.controller;

import com.pucminas.ti.lumen.dto.ItemResponse;
import com.pucminas.ti.lumen.service.ItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(value = "/api/itens")
public class ItemController {

    @Autowired
    private ItemService itemService;

    // READ

    @GetMapping
    public ResponseEntity<List<ItemResponse>> findAll(){
        try {
            List<ItemResponse> list = itemService.findAll();
            return ResponseEntity.ok().body(list);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<ItemResponse> findById(@PathVariable Long id){
        try {
            ItemResponse obj = itemService.findById(id);
            return ResponseEntity.ok().body(obj);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
