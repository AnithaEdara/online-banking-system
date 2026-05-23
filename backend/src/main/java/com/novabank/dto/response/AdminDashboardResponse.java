package com.novabank.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {
    private long totalUsers;
    private long activeUsers;
    private long frozenUsers;
    private long totalAccounts;
    private long totalTransactions;
    private long flaggedTransactions;
    private BigDecimal totalDeposits;
    private BigDecimal totalBalance;
    private BigDecimal revenueMetrics;
    private List<Map<String, Object>> transactionTrend;
    private List<Map<String, Object>> userGrowth;
}
