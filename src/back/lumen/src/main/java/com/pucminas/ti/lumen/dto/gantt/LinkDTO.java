package com.pucminas.ti.lumen.dto.gantt;

import lombok.Data;

@Data
public class LinkDTO {
    private Long id;
    private Long source; 
    private Long target; 
    private String type = "0"; 
}