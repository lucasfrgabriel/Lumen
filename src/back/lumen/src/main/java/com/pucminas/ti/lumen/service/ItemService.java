package com.pucminas.ti.lumen.service;

import com.pucminas.ti.lumen.domain.Item;
import com.pucminas.ti.lumen.dto.ItemResponse;
import com.pucminas.ti.lumen.repository.ItemRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ItemService {

    @Autowired
    private ItemRepository itemRepository;

    public List<ItemResponse> findAll() {
        List<Item> itens = itemRepository.findAll();

        return itens.stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ItemResponse findById(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Item não encontrado com ID: " + id));

        return mapToResponse(item);
    }

    /**
     * Converte uma entidade Item em um DTO de resposta.
     * Este método é privado e serve como um "mapper"
     * para formatar os dados antes de enviá-los.
     */
    private ItemResponse mapToResponse(Item item) {
        return new ItemResponse(
                item.getId(),
                item.getCodigo(),
                item.getNome(),
                item.getUnidadeMedida(),
                item.getQuantidadeEstoque()
        );
    }
}
