package com.novabank.service;

import com.novabank.dto.request.BeneficiaryRequest;
import com.novabank.dto.response.BeneficiaryResponse;
import com.novabank.entity.Beneficiary;
import com.novabank.entity.User;
import com.novabank.exception.BadRequestException;
import com.novabank.exception.ResourceNotFoundException;
import com.novabank.mapper.EntityMapper;
import com.novabank.repository.AccountRepository;
import com.novabank.repository.BeneficiaryRepository;
import com.novabank.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final EntityMapper mapper;
    private final AuditService auditService;

    public List<BeneficiaryResponse> getBeneficiaries(Long userId) {
        return beneficiaryRepository.findByUserIdOrderByFavoriteDescNameAsc(userId).stream()
                .map(mapper::toBeneficiaryResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BeneficiaryResponse addBeneficiary(Long userId, BeneficiaryRequest request) {
        if (!accountRepository.existsByAccountNumber(request.getAccountNumber())) {
            throw new BadRequestException("Account number does not exist");
        }
        if (beneficiaryRepository.existsByUserIdAndAccountNumber(userId, request.getAccountNumber())) {
            throw new BadRequestException("Beneficiary already exists");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Beneficiary beneficiary = Beneficiary.builder()
                .user(user)
                .name(request.getName())
                .accountNumber(request.getAccountNumber())
                .bankName(request.getBankName())
                .nickname(request.getNickname())
                .favorite(request.getFavorite() != null ? request.getFavorite() : false)
                .build();

        beneficiary = beneficiaryRepository.save(beneficiary);
        auditService.log(user, "ADD_BENEFICIARY", "BENEFICIARY", beneficiary.getId(), request.getName());
        return mapper.toBeneficiaryResponse(beneficiary);
    }

    @Transactional
    public BeneficiaryResponse updateBeneficiary(Long userId, Long id, BeneficiaryRequest request) {
        Beneficiary beneficiary = getOwnedBeneficiary(userId, id);
        beneficiary.setName(request.getName());
        beneficiary.setAccountNumber(request.getAccountNumber());
        beneficiary.setBankName(request.getBankName());
        beneficiary.setNickname(request.getNickname());
        if (request.getFavorite() != null) beneficiary.setFavorite(request.getFavorite());
        return mapper.toBeneficiaryResponse(beneficiaryRepository.save(beneficiary));
    }

    @Transactional
    public BeneficiaryResponse toggleFavorite(Long userId, Long id) {
        Beneficiary beneficiary = getOwnedBeneficiary(userId, id);
        beneficiary.setFavorite(!beneficiary.getFavorite());
        return mapper.toBeneficiaryResponse(beneficiaryRepository.save(beneficiary));
    }

    @Transactional
    public void deleteBeneficiary(Long userId, Long id) {
        Beneficiary beneficiary = getOwnedBeneficiary(userId, id);
        beneficiaryRepository.delete(beneficiary);
        auditService.log(beneficiary.getUser(), "DELETE_BENEFICIARY", "BENEFICIARY", id, beneficiary.getName());
    }

    private Beneficiary getOwnedBeneficiary(Long userId, Long id) {
        return beneficiaryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found"));
    }
}
