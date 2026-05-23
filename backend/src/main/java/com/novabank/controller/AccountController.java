package com.novabank.controller;

import com.novabank.dto.request.CreateAccountRequest;
import com.novabank.dto.request.MoneyRequest;
import com.novabank.dto.response.AccountResponse;
import com.novabank.security.SecurityUtils;
import com.novabank.service.AccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
@Tag(name = "Accounts")
public class AccountController {

    private final AccountService accountService;
    private final SecurityUtils securityUtils;

    @PostMapping
    @Operation(summary = "Create bank account")
    public ResponseEntity<AccountResponse> createAccount(@Valid @RequestBody CreateAccountRequest request) {
        return ResponseEntity.ok(accountService.createAccount(securityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    @Operation(summary = "List user accounts")
    public ResponseEntity<List<AccountResponse>> getAccounts() {
        return ResponseEntity.ok(accountService.getUserAccounts(securityUtils.getCurrentUserId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get account by ID")
    public ResponseEntity<AccountResponse> getAccount(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getAccount(securityUtils.getCurrentUserId(), id));
    }

    @PostMapping("/{id}/deposit")
    @Operation(summary = "Deposit money")
    public ResponseEntity<AccountResponse> deposit(@PathVariable Long id, @Valid @RequestBody MoneyRequest request) {
        return ResponseEntity.ok(accountService.deposit(securityUtils.getCurrentUserId(), id, request));
    }

    @PostMapping("/{id}/withdraw")
    @Operation(summary = "Withdraw money")
    public ResponseEntity<AccountResponse> withdraw(@PathVariable Long id, @Valid @RequestBody MoneyRequest request) {
        return ResponseEntity.ok(accountService.withdraw(securityUtils.getCurrentUserId(), id, request));
    }
}
