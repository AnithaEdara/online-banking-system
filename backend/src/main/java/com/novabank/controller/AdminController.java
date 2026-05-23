package com.novabank.controller;

import com.novabank.dto.request.GenerateReportRequest;
import com.novabank.dto.request.UpdateProfileRequest;
import com.novabank.dto.response.*;
import com.novabank.entity.enums.TransactionType;
import com.novabank.security.SecurityUtils;
import com.novabank.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin")
public class AdminController {

    private final AdminService adminService;
    private final SecurityUtils securityUtils;

    @GetMapping("/dashboard/stats")
    @Operation(summary = "Admin dashboard stats")
    public ResponseEntity<AdminDashboardResponse> getStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    @Operation(summary = "List users")
    public ResponseEntity<PageResponse<UserResponse>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getUsers(search, page, size));
    }

    @PutMapping("/users/{id}")
    @Operation(summary = "Update user")
    public ResponseEntity<UserResponse> updateUser(@PathVariable Long id, @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(adminService.updateUser(id, request));
    }

    @PatchMapping("/users/{id}/freeze")
    @Operation(summary = "Freeze user")
    public ResponseEntity<UserResponse> freezeUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.freezeUser(id, securityUtils.getCurrentUser().getUser()));
    }

    @PatchMapping("/users/{id}/unfreeze")
    @Operation(summary = "Unfreeze user")
    public ResponseEntity<UserResponse> unfreezeUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.unfreezeUser(id, securityUtils.getCurrentUser().getUser()));
    }

    @PatchMapping("/users/{id}/activate")
    @Operation(summary = "Activate user")
    public ResponseEntity<UserResponse> activateUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.activateUser(id, true, securityUtils.getCurrentUser().getUser()));
    }

    @PatchMapping("/users/{id}/deactivate")
    @Operation(summary = "Deactivate user")
    public ResponseEntity<UserResponse> deactivateUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.activateUser(id, false, securityUtils.getCurrentUser().getUser()));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete user")
    public ResponseEntity<MessageResponse> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id, securityUtils.getCurrentUser().getUser());
        return ResponseEntity.ok(MessageResponse.builder().message("User deleted").build());
    }

    @GetMapping("/accounts")
    @Operation(summary = "List all accounts")
    public ResponseEntity<PageResponse<AccountResponse>> getAccounts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getAllAccounts(page, size));
    }

    @GetMapping("/transactions")
    @Operation(summary = "List all transactions")
    public ResponseEntity<PageResponse<TransactionResponse>> getTransactions(
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) Boolean flagged,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getAllTransactions(type, flagged, fromDate, toDate, search, page, size));
    }

    @PatchMapping("/transactions/{id}/flag")
    @Operation(summary = "Flag suspicious transaction")
    public ResponseEntity<TransactionResponse> flagTransaction(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.flagTransaction(id, securityUtils.getCurrentUser().getUser()));
    }

    @GetMapping("/reports")
    @Operation(summary = "List reports")
    public ResponseEntity<PageResponse<ReportResponse>> getReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getReports(page, size));
    }

    @PostMapping("/reports/generate")
    @Operation(summary = "Generate report")
    public ResponseEntity<ReportResponse> generateReport(@Valid @RequestBody GenerateReportRequest request) {
        return ResponseEntity.ok(adminService.generateReport(request, securityUtils.getCurrentUser().getUser()));
    }
}
