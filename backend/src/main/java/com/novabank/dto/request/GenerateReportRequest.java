package com.novabank.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GenerateReportRequest {
    @NotBlank
    private String type;

    @NotBlank
    private String title;
}
