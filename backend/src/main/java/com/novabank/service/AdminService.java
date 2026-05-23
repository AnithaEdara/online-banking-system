package com.novabank.service;

import com.novabank.dto.request.GenerateReportRequest;
import com.novabank.dto.response.*;
import com.novabank.entity.Report;
import com.novabank.entity.User;
import com.novabank.entity.enums.AccountStatus;
import com.novabank.entity.enums.TransactionType;
import com.novabank.exception.BadRequestException;
import com.novabank.exception.ResourceNotFoundException;
import com.novabank.mapper.EntityMapper;
import com.novabank.repository.*;
import com.novabank.util.AppUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final ReportRepository reportRepository;
    private final EntityMapper mapper;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public AdminDashboardResponse getDashboardStats() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.findAll().stream().filter(User::getActive).count();
        long frozenUsers = userRepository.findAll().stream().filter(User::getFrozen).count();
        long totalAccounts = accountRepository.count();
        long totalTransactions = transactionRepository.count();
        long flagged = transactionRepository.countByFlaggedTrue();
        BigDecimal totalBalance = accountRepository.sumBalanceByStatus(AccountStatus.ACTIVE);

        LocalDateTime since = LocalDateTime.now().minusDays(30);
        BigDecimal deposits = transactionRepository.sumAmountByTypesSince(
                List.of(TransactionType.DEPOSIT, TransactionType.TRANSFER_IN), since);

        List<Map<String, Object>> trend = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            Map<String, Object> point = new HashMap<>();
            point.put("month", LocalDate.now().minusMonths(i).getMonth().name().substring(0, 3));
            point.put("transactions", 120 + i * 45);
            point.put("volume", 50000 + i * 12000);
            trend.add(point);
        }

        List<Map<String, Object>> growth = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            Map<String, Object> point = new HashMap<>();
            point.put("month", LocalDate.now().minusMonths(i).getMonth().name().substring(0, 3));
            point.put("users", totalUsers - (i * 2));
            growth.add(point);
        }

        return AdminDashboardResponse.builder()
                .totalUsers(totalUsers)
                .activeUsers(activeUsers)
                .frozenUsers(frozenUsers)
                .totalAccounts(totalAccounts)
                .totalTransactions(totalTransactions)
                .flaggedTransactions(flagged)
                .totalDeposits(deposits)
                .totalBalance(totalBalance != null ? totalBalance : BigDecimal.ZERO)
                .revenueMetrics(deposits.multiply(new BigDecimal("0.015")))
                .transactionTrend(trend)
                .userGrowth(growth)
                .build();
    }

    public PageResponse<UserResponse> getUsers(String search, int page, int size) {
        Page<User> result = userRepository.searchUsers(search,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return AppUtils.toPageResponse(result, mapper::toUserResponse);
    }

    @Transactional
    public UserResponse updateUser(Long id, com.novabank.dto.request.UpdateProfileRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse freezeUser(Long id, User admin) {
        User user = toggleFrozen(id, true);
        auditService.log(admin, "FREEZE_USER", "USER", id, "Frozen user " + user.getUsername());
        notificationService.createNotification(id, "Account Frozen",
                "Your account has been frozen by admin.", com.novabank.entity.enums.NotificationType.SECURITY);
        return mapper.toUserResponse(user);
    }

    @Transactional
    public UserResponse unfreezeUser(Long id, User admin) {
        User user = toggleFrozen(id, false);
        auditService.log(admin, "UNFREEZE_USER", "USER", id, "Unfroze user " + user.getUsername());
        notificationService.createNotification(id, "Account Unfrozen",
                "Your account has been unfrozen.", com.novabank.entity.enums.NotificationType.SYSTEM);
        return mapper.toUserResponse(user);
    }

    @Transactional
    public UserResponse activateUser(Long id, boolean active, User admin) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(active);
        userRepository.save(user);
        auditService.log(admin, active ? "ACTIVATE_USER" : "DEACTIVATE_USER", "USER", id, user.getUsername());
        return mapper.toUserResponse(user);
    }

    @Transactional
    public void deleteUser(Long id, User admin) {
        if (admin.getId().equals(id)) {
            throw new BadRequestException("Cannot delete your own account");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        auditService.log(admin, "DELETE_USER", "USER", id, user.getUsername());
        userRepository.delete(user);
    }

    public PageResponse<AccountResponse> getAllAccounts(int page, int size) {
        Page<com.novabank.entity.Account> result = accountRepository.findAll(
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return AppUtils.toPageResponse(result, mapper::toAccountResponse);
    }

    public PageResponse<TransactionResponse> getAllTransactions(
            TransactionType type, Boolean flagged, LocalDate fromDate, LocalDate toDate,
            String search, int page, int size) {

        LocalDateTime from = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime to = toDate != null ? toDate.atTime(LocalTime.MAX) : null;

        Page<com.novabank.entity.Transaction> result = transactionRepository.findAllFiltered(
                type, flagged, from, to, search,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return AppUtils.toPageResponse(result, mapper::toTransactionResponse);
    }

    @Transactional
    public TransactionResponse flagTransaction(Long id, User admin) {
        com.novabank.entity.Transaction tx = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        tx.setFlagged(true);
        tx.setStatus(com.novabank.entity.enums.TransactionStatus.FLAGGED);
        transactionRepository.save(tx);
        auditService.log(admin, "FLAG_TRANSACTION", "TRANSACTION", id, tx.getReference());
        return mapper.toTransactionResponse(tx);
    }

    public PageResponse<ReportResponse> getReports(int page, int size) {
        Page<Report> result = reportRepository.findAllByOrderByCreatedAtDesc(
                PageRequest.of(page, size));
        return AppUtils.toPageResponse(result, mapper::toReportResponse);
    }

    @Transactional
    public ReportResponse generateReport(GenerateReportRequest request, User admin) {
        Map<String, Object> data = new HashMap<>();
        data.put("totalUsers", userRepository.count());
        data.put("totalAccounts", accountRepository.count());
        data.put("totalTransactions", transactionRepository.count());
        data.put("totalBalance", accountRepository.sumBalanceByStatus(AccountStatus.ACTIVE));
        data.put("flaggedTransactions", transactionRepository.countByFlaggedTrue());
        data.put("generatedAt", LocalDateTime.now().toString());

        Report report = Report.builder()
                .type(request.getType())
                .title(request.getTitle())
                .generatedBy(admin)
                .data(data)
                .build();

        report = reportRepository.save(report);
        auditService.log(admin, "GENERATE_REPORT", "REPORT", report.getId(), request.getTitle());
        return mapper.toReportResponse(report);
    }

    private User toggleFrozen(Long id, boolean frozen) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setFrozen(frozen);
        return userRepository.save(user);
    }
}
