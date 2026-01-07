package com.pucminas.ti.lumen.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pucminas.ti.lumen.domain.logistica.RequisicaoCompraItem;

public interface RequisicaoCompraItemRepository extends JpaRepository<RequisicaoCompraItem, Long> {
    List<RequisicaoCompraItem> findByRequisicaoCompraId(Long requisicaoId);
}
