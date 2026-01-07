package com.pucminas.ti.lumen.repository;

import com.pucminas.ti.lumen.domain.Obras.EtapaObra;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EtapaObraRepository extends JpaRepository<EtapaObra, Long> {
    List<EtapaObra> findByObraId(Long obraId);
}