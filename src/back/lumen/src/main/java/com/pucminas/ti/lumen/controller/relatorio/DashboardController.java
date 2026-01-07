package com.pucminas.ti.lumen.controller.relatorio;

import com.pucminas.ti.lumen.dto.relatorio.DashboardResponse;
import com.pucminas.ti.lumen.service.Relatorio.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(value = "/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/executivo/{obraId}")
    public ResponseEntity<DashboardResponse> getResumoExecutivo(@PathVariable Long obraId) {
        DashboardResponse resumo = dashboardService.getResumoExecutivo(obraId);
        return ResponseEntity.ok(resumo);
    }
}
