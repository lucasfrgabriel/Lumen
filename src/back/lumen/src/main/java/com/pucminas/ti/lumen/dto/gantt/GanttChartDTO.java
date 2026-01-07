package com.pucminas.ti.lumen.dto.gantt;

import lombok.Data;
import java.util.List;

@Data
public class GanttChartDTO {
    private List<TaskDTO> data;
    private List<LinkDTO> links;
}