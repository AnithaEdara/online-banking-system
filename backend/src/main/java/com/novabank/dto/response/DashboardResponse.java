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
public class DashboardResponse {
    private BigDecimal totalBalance;
    private int accountCount;
    private long transactionCount;
    private long unreadNotifications;
    private List<TransactionResponse> recentTransactions;
    private Map<String, BigDecimal> spendingByCategory;
    private List<Map<String, Object>> monthlyTrend;
}
