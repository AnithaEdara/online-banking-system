package com.novabank.dto.request;

import com.novabank.entity.enums.AccountType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateAccountRequest {
    @NotNull
    private AccountType accountType;
}
