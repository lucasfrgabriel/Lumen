package com.pucminas.ti.lumen.dto.gantt;

import lombok.Data;

@Data
public class TaskDTO {
    private Long id;
    private String text;
    private String start_date;
    private String end_date;
    private Long parent; 
    private Integer progress; 
}