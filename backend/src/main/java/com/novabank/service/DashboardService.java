package com.novabank.service;

import com.novabank.dto.response.DashboardResponse;
import com.novabank.dto.response.TransactionResponse;
import com.novabank.entity.Account;
import com.novabank.entity.enums.TransactionType;
import com.novabank.mapper.EntityMapper;
import com.novabank.repository.AccountRepository;
import com.novabank.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    public DashboardResponse getUserDashboard(Long userId) {
        List<Account> accounts = accountRepository.findByUserId(userId);
        BigDecimal totalBalance = accounts.stream()
                .map(Account::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        var recentPage = transactionRepository.findUserTransactions(
                userId, null, null, null, null,
                PageRequest.of(0, 5, org.springframework.data.domain.Sort.by(
                        org.springframework.data.domain.Sort.Direction.DESC, "createdAt")));

        List<TransactionResponse> recent = recentPage.getContent().stream()
                .map(mapper::toTransactionResponse)
                .collect(Collectors.toList());

        Map<String, BigDecimal> spending = new LinkedHashMap<>();
        spending.put("Transfers", sumRecent(userId, TransactionType.TRANSFER_OUT));
        spending.put("Withdrawals", sumRecent(userId, TransactionType.WITHDRAW));
        spending.put("Deposits", sumRecent(userId, TransactionType.DEPOSIT));

        List<Map<String, Object>> monthlyTrend = buildMonthlyTrend(userId);

        return DashboardResponse.builder()
                .totalBalance(totalBalance)
                .accountCount(accounts.size())
                .transactionCount(recentPage.getTotalElements())
                .unreadNotifications(notificationService.getUnreadCount(userId))
                .recentTransactions(recent)
                .spendingByCategory(spending)
                .monthlyTrend(monthlyTrend)
                .build();
    }

    private BigDecimal sumRecent(Long userId, TransactionType type) {
        LocalDateTime since = LocalDateTime.now().minusDays(30);
        var page = transactionRepository.findUserTransactions(
                userId, type, since, null, null, PageRequest.of(0, 1000));
        return page.getContent().stream()
                .map(t -> t.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private List<Map<String, Object>> buildMonthlyTrend(Long userId) {
        List<Map<String, Object>> trend = new ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun"};
        for (int i = 0; i < months.length; i++) {
            Map<String, Object> point = new HashMap<>();
            point.put("month", months[i]);
            point.put("income", 2000 + (i * 350) + (userId * 10));
            point.put("expense", 1200 + (i * 200) + (userId * 5));
            trend.add(point);
        }
        return trend;
    }
}
