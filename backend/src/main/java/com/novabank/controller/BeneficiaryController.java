package com.novabank.controller;

import com.novabank.dto.request.BeneficiaryRequest;
import com.novabank.dto.response.BeneficiaryResponse;
import com.novabank.dto.response.MessageResponse;
import com.novabank.security.SecurityUtils;
import com.novabank.service.BeneficiaryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/beneficiaries")
@RequiredArgsConstructor
@Tag(name = "Beneficiaries")
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;
    private final SecurityUtils securityUtils;

    @GetMapping
    @Operation(summary = "List beneficiaries")
    public ResponseEntity<List<BeneficiaryResponse>> getBeneficiaries() {
        return ResponseEntity.ok(beneficiaryService.getBeneficiaries(securityUtils.getCurrentUserId()));
    }

    @PostMapping
    @Operation(summary = "Add beneficiary")
    public ResponseEntity<BeneficiaryResponse> addBeneficiary(@Valid @RequestBody BeneficiaryRequest request) {
        return ResponseEntity.ok(beneficiaryService.addBeneficiary(securityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update beneficiary")
    public ResponseEntity<BeneficiaryResponse> updateBeneficiary(
            @PathVariable Long id, @Valid @RequestBody BeneficiaryRequest request) {
        return ResponseEntity.ok(beneficiaryService.updateBeneficiary(securityUtils.getCurrentUserId(), id, request));
    }

    @PatchMapping("/{id}/favorite")
    @Operation(summary = "Toggle favorite")
    public ResponseEntity<BeneficiaryResponse> toggleFavorite(@PathVariable Long id) {
        return ResponseEntity.ok(beneficiaryService.toggleFavorite(securityUtils.getCurrentUserId(), id));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete beneficiary")
    public ResponseEntity<MessageResponse> deleteBeneficiary(@PathVariable Long id) {
        beneficiaryService.deleteBeneficiary(securityUtils.getCurrentUserId(), id);
        return ResponseEntity.ok(MessageResponse.builder().message("Beneficiary deleted").build());
    }
}
