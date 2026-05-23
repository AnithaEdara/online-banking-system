package com.novabank.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class BeneficiaryRequest {
    @NotBlank @Size(max = 100)
    private String name;

    @NotBlank @Size(max = 20)
    private String accountNumber;

    @Size(max = 100)
    private String bankName;

    @Size(max = 50)
    private String nickname;

    private Boolean favorite;
}
