package com.novabank.service;

import com.novabank.dto.request.TransferRequest;
import com.novabank.dto.response.PageResponse;
import com.novabank.dto.response.TransactionResponse;
import com.novabank.entity.Account;
import com.novabank.entity.Transaction;
import com.novabank.entity.enums.NotificationType;
import com.novabank.entity.enums.TransactionStatus;
import com.novabank.entity.enums.TransactionType;
import com.novabank.exception.BadRequestException;
import com.novabank.exception.ResourceNotFoundException;
import com.novabank.mapper.EntityMapper;
import com.novabank.repository.AccountRepository;
import com.novabank.repository.TransactionRepository;
import com.novabank.util.AppUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final EntityMapper mapper;
    private final AuditService auditService;
    private final NotificationService notificationService;

    @Transactional
    public TransactionResponse transfer(Long userId, TransferRequest request) {
        if (request.getAmount().compareTo(java.math.BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Amount must be positive");
        }

        Account fromAccount = accountRepository.findByIdForUpdate(request.getFromAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found"));

        if (!fromAccount.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied to source account");
        }
        if (fromAccount.getUser().getFrozen()) {
            throw new BadRequestException("Account is frozen");
        }
        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new BadRequestException("Insufficient balance");
        }

        Account toAccount = accountRepository.findByAccountNumber(request.getToAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Destination account not found"));

        if (fromAccount.getId().equals(toAccount.getId())) {
            throw new BadRequestException("Cannot transfer to the same account");
        }

        Account lockedTo = accountRepository.findByIdForUpdate(toAccount.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Destination account not found"));

        fromAccount.setBalance(fromAccount.getBalance().subtract(request.getAmount()));
        lockedTo.setBalance(lockedTo.getBalance().add(request.getAmount()));
        accountRepository.save(fromAccount);
        accountRepository.save(lockedTo);

        String ref = AppUtils.generateReference();
        String desc = request.getDescription() != null ? request.getDescription() : "Fund transfer";

        Transaction outTx = Transaction.builder()
                .reference(ref + "-OUT")
                .fromAccount(fromAccount)
                .toAccount(lockedTo)
                .amount(request.getAmount())
                .type(TransactionType.TRANSFER_OUT)
                .status(TransactionStatus.COMPLETED)
                .description(desc)
                .build();

        Transaction inTx = Transaction.builder()
                .reference(ref + "-IN")
                .fromAccount(fromAccount)
                .toAccount(lockedTo)
                .amount(request.getAmount())
                .type(TransactionType.TRANSFER_IN)
                .status(TransactionStatus.COMPLETED)
                .description(desc)
                .build();

        transactionRepository.save(outTx);
        transactionRepository.save(inTx);

        auditService.log(fromAccount.getUser(), "TRANSFER", "TRANSACTION", outTx.getId(),
                "Transferred " + request.getAmount() + " to " + lockedTo.getAccountNumber());

        notificationService.createNotification(userId, "Transfer Successful",
                "Transferred $" + request.getAmount() + " to " + lockedTo.getAccountNumber(),
                NotificationType.TRANSFER);
        notificationService.createNotification(lockedTo.getUser().getId(), "Funds Received",
                "Received $" + request.getAmount() + " from " + fromAccount.getAccountNumber(),
                NotificationType.TRANSFER);

        return mapper.toTransactionResponse(outTx);
    }

    public PageResponse<TransactionResponse> getUserTransactions(
            Long userId, TransactionType type, LocalDate fromDate, LocalDate toDate,
            String search, int page, int size, String sort) {

        LocalDateTime from = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime to = toDate != null ? toDate.atTime(LocalTime.MAX) : null;
        Sort sorting = Sort.by(Sort.Direction.DESC, sort != null ? sort : "createdAt");

        Page<Transaction> result = transactionRepository.findUserTransactions(
                userId, type, from, to, search, PageRequest.of(page, size, sorting));
        return AppUtils.toPageResponse(result, mapper::toTransactionResponse);
    }

    public TransactionResponse getTransaction(Long userId, Long transactionId) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        boolean owns = (tx.getFromAccount() != null && tx.getFromAccount().getUser().getId().equals(userId))
                || (tx.getToAccount() != null && tx.getToAccount().getUser().getId().equals(userId));

        if (!owns) {
            throw new BadRequestException("Access denied");
        }
        return mapper.toTransactionResponse(tx);
    }

    public byte[] generateStatement(Long userId, Long accountId, LocalDate fromDate, LocalDate toDate) throws IOException {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        if (!account.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied");
        }

        LocalDateTime from = fromDate.atStartOfDay();
        LocalDateTime to = toDate.atTime(LocalTime.MAX);
        List<Transaction> transactions = transactionRepository.findStatementTransactions(accountId, from, to);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(out);
        writer.println("Reference,Date,Type,Amount,Description,Status");
        for (Transaction tx : transactions) {
            writer.printf("%s,%s,%s,%s,%s,%s%n",
                    tx.getReference(),
                    tx.getCreatedAt(),
                    tx.getType(),
                    tx.getAmount(),
                    tx.getDescription() != null ? tx.getDescription().replace(",", " ") : "",
                    tx.getStatus());
        }
        writer.flush();
        return out.toByteArray();
    }
}
