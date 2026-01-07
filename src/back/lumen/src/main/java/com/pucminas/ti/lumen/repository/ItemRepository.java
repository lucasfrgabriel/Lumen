package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Item;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ItemRepository extends JpaRepository<Item, Long> {
    Optional<Item> findByCodigo(String codigo);
}
