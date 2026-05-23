package com.novabank.service;

import com.novabank.dto.request.CreateAccountRequest;
import com.novabank.dto.request.MoneyRequest;
import com.novabank.dto.response.AccountResponse;
import com.novabank.entity.Account;
import com.novabank.entity.Transaction;
import com.novabank.entity.User;
import com.novabank.entity.enums.AccountStatus;
import com.novabank.entity.enums.NotificationType;
import com.novabank.entity.enums.TransactionStatus;
import com.novabank.entity.enums.TransactionType;
import com.novabank.exception.BadRequestException;
import com.novabank.exception.ResourceNotFoundException;
import com.novabank.mapper.EntityMapper;
import com.novabank.repository.AccountRepository;
import com.novabank.repository.TransactionRepository;
import com.novabank.repository.UserRepository;
import com.novabank.util.AppUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final EntityMapper mapper;
    private final AuditService auditService;
    private final NotificationService notificationService;

    @Transactional
    public AccountResponse createAccount(Long userId, CreateAccountRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getFrozen()) {
            throw new BadRequestException("Account creation blocked - user is frozen");
        }

        String accountNumber;
        do {
            accountNumber = AppUtils.generateAccountNumber();
        } while (accountRepository.existsByAccountNumber(accountNumber));

        Account account = Account.builder()
                .accountNumber(accountNumber)
                .user(user)
                .accountType(request.getAccountType())
                .status(AccountStatus.ACTIVE)
                .build();

        account = accountRepository.save(account);
        auditService.log(user, "CREATE_ACCOUNT", "ACCOUNT", account.getId(),
                "Created " + request.getAccountType() + " account");
        notificationService.createNotification(userId, "Account Created",
                "Your new " + request.getAccountType().name().toLowerCase() + " account is ready.",
                NotificationType.SYSTEM);

        return mapper.toAccountResponse(account);
    }

    public List<AccountResponse> getUserAccounts(Long userId) {
        return accountRepository.findByUserId(userId).stream()
                .map(mapper::toAccountResponse)
                .collect(Collectors.toList());
    }

    public AccountResponse getAccount(Long userId, Long accountId) {
        Account account = getOwnedAccount(userId, accountId);
        return mapper.toAccountResponse(account);
    }

    @Transactional
    public AccountResponse deposit(Long userId, Long accountId, MoneyRequest request) {
        Account account = accountRepository.findByIdForUpdate(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        validateAccountAccess(userId, account);

        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);

        Transaction tx = Transaction.builder()
                .reference(AppUtils.generateReference())
                .toAccount(account)
                .amount(request.getAmount())
                .type(TransactionType.DEPOSIT)
                .status(TransactionStatus.COMPLETED)
                .description(request.getDescription() != null ? request.getDescription() : "Deposit")
                .build();
        transactionRepository.save(tx);

        auditService.log(account.getUser(), "DEPOSIT", "ACCOUNT", accountId,
                "Deposited " + request.getAmount());
        notificationService.createNotification(userId, "Deposit Successful",
                "Deposited $" + request.getAmount() + " to account " + account.getAccountNumber(),
                NotificationType.TRANSFER);

        return mapper.toAccountResponse(account);
    }

    @Transactional
    public AccountResponse withdraw(Long userId, Long accountId, MoneyRequest request) {
        Account account = accountRepository.findByIdForUpdate(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        validateAccountAccess(userId, account);

        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new BadRequestException("Insufficient balance");
        }

        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);

        Transaction tx = Transaction.builder()
                .reference(AppUtils.generateReference())
                .fromAccount(account)
                .amount(request.getAmount())
                .type(TransactionType.WITHDRAW)
                .status(TransactionStatus.COMPLETED)
                .description(request.getDescription() != null ? request.getDescription() : "Withdrawal")
                .build();
        transactionRepository.save(tx);

        auditService.log(account.getUser(), "WITHDRAW", "ACCOUNT", accountId,
                "Withdrew " + request.getAmount());
        notificationService.createNotification(userId, "Withdrawal Successful",
                "Withdrew $" + request.getAmount() + " from account " + account.getAccountNumber(),
                NotificationType.TRANSFER);

        return mapper.toAccountResponse(account);
    }

    private Account getOwnedAccount(Long userId, Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        if (!account.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied to this account");
        }
        return account;
    }

    private void validateAccountAccess(Long userId, Account account) {
        if (!account.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied to this account");
        }
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BadRequestException("Account is not active");
        }
        if (account.getUser().getFrozen()) {
            throw new BadRequestException("User account is frozen");
        }
    }
}
