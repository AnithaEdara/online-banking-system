package com.novabank.config;

import com.novabank.entity.*;
import com.novabank.entity.enums.*;
import com.novabank.repository.*;
import com.novabank.util.AppUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final BeneficiaryRepository beneficiaryRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded, skipping...");
            return;
        }

        log.info("Seeding Nova Bank database...");

        Role adminRole = roleRepository.save(Role.builder().name(RoleName.ADMIN).build());
        Role userRole = roleRepository.save(Role.builder().name(RoleName.USER).build());

        User admin = createUser("admin", "admin@novabank.com", "Admin@123", "System", "Admin",
                true, Set.of(adminRole, userRole));
        User john = createUser("john.doe", "john@example.com", "User@123", "John", "Doe",
                true, Set.of(userRole));
        User jane = createUser("jane.smith", "jane@example.com", "User@123", "Jane", "Smith",
                true, Set.of(userRole));
        User mike = createUser("mike.wilson", "mike@example.com", "User@123", "Mike", "Wilson",
                true, Set.of(userRole));
        User sarah = createUser("sarah.jones", "sarah@example.com", "User@123", "Sarah", "Jones",
                true, Set.of(userRole));
        User alex = createUser("alex.brown", "alex@example.com", "User@123", "Alex", "Brown",
                true, Set.of(userRole));

        Account johnChecking = createAccount(john, AccountType.CHECKING, new BigDecimal("12450.00"), "NV1000000001");
        Account johnSavings = createAccount(john, AccountType.SAVINGS, new BigDecimal("8200.00"), "NV1000000002");
        Account janeChecking = createAccount(jane, AccountType.CHECKING, new BigDecimal("15600.00"), "NV1000000003");
        Account mikeChecking = createAccount(mike, AccountType.CHECKING, new BigDecimal("9800.00"), "NV1000000004");
        Account sarahSavings = createAccount(sarah, AccountType.SAVINGS, new BigDecimal("22100.00"), "NV1000000005");
        Account alexChecking = createAccount(alex, AccountType.CHECKING, new BigDecimal("5400.00"), "NV1000000006");
        Account adminChecking = createAccount(admin, AccountType.CHECKING, new BigDecimal("50000.00"), "NV1000000007");

        seedTransactions(johnChecking, johnSavings, janeChecking, mikeChecking);
        seedBeneficiaries(john, jane, mike, janeChecking, mikeChecking, sarahSavings);
        seedNotifications(john, jane, admin);

        log.info("=== Nova Bank Test Users ===");
        log.info("ADMIN  | id={} | username=admin      | password=Admin@123", admin.getId());
        log.info("USER   | id={} | username=john.doe   | password=User@123", john.getId());
        log.info("USER   | id={} | username=jane.smith | password=User@123", jane.getId());
        log.info("USER   | id={} | username=mike.wilson| password=User@123", mike.getId());
        log.info("USER   | id={} | username=sarah.jones| password=User@123", sarah.getId());
        log.info("USER   | id={} | username=alex.brown | password=User@123", alex.getId());
        log.info("Database seeding completed.");
    }

    private User createUser(String username, String email, String password,
                            String firstName, String lastName, boolean verified, Set<Role> roles) {
        User user = User.builder()
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(password))
                .firstName(firstName)
                .lastName(lastName)
                .phone("+1-555-0100")
                .emailVerified(verified)
                .active(true)
                .frozen(false)
                .roles(new HashSet<>(roles))
                .build();
        return userRepository.save(user);
    }

    private Account createAccount(User user, AccountType type, BigDecimal balance, String accountNumber) {
        Account account = Account.builder()
                .user(user)
                .accountNumber(accountNumber)
                .accountType(type)
                .balance(balance)
                .currency("USD")
                .status(AccountStatus.ACTIVE)
                .build();
        return accountRepository.save(account);
    }

    private void seedTransactions(Account johnChecking, Account johnSavings, Account janeChecking, Account mikeChecking) {
        createTx("TXN001-DEP", null, johnChecking, new BigDecimal("500.00"), TransactionType.DEPOSIT, "Salary deposit");
        createTx("TXN002-WD", johnChecking, null, new BigDecimal("150.00"), TransactionType.WITHDRAW, "ATM withdrawal");
        createTx("TXN003-OUT", johnChecking, janeChecking, new BigDecimal("250.00"), TransactionType.TRANSFER_OUT, "Payment to Jane");
        createTx("TXN003-IN", johnChecking, janeChecking, new BigDecimal("250.00"), TransactionType.TRANSFER_IN, "Payment from John");
        createTx("TXN004-OUT", johnChecking, johnSavings, new BigDecimal("1000.00"), TransactionType.TRANSFER_OUT, "Savings transfer");
        createTx("TXN004-IN", johnChecking, johnSavings, new BigDecimal("1000.00"), TransactionType.TRANSFER_IN, "Savings transfer");
        createTx("TXN005-DEP", null, janeChecking, new BigDecimal("3200.00"), TransactionType.DEPOSIT, "Freelance payment");
        createTx("TXN006-OUT", janeChecking, mikeChecking, new BigDecimal("75.00"), TransactionType.TRANSFER_OUT, "Split bill");
        createTx("TXN006-IN", janeChecking, mikeChecking, new BigDecimal("75.00"), TransactionType.TRANSFER_IN, "Split bill");
        createTx("TXN007-WD", mikeChecking, null, new BigDecimal("200.00"), TransactionType.WITHDRAW, "Cash withdrawal");
        createTx("TXN008-DEP", null, johnChecking, new BigDecimal("1800.00"), TransactionType.DEPOSIT, "Bonus payment");
        createTx("TXN009-DEP", null, johnSavings, new BigDecimal("500.00"), TransactionType.DEPOSIT, "Interest");
        createTx("TXN010-OUT", johnChecking, mikeChecking, new BigDecimal("120.00"), TransactionType.TRANSFER_OUT, "Dinner split");
        createTx("TXN010-IN", johnChecking, mikeChecking, new BigDecimal("120.00"), TransactionType.TRANSFER_IN, "Dinner split");

        for (int i = 11; i <= 40; i++) {
            BigDecimal amount = new BigDecimal(50 + (i * 23) % 500);
            TransactionType type = i % 3 == 0 ? TransactionType.DEPOSIT :
                    i % 3 == 1 ? TransactionType.WITHDRAW : TransactionType.TRANSFER_OUT;
            createTx("TXN" + String.format("%03d", i),
                    type == TransactionType.WITHDRAW || type == TransactionType.TRANSFER_OUT ? johnChecking : null,
                    type == TransactionType.DEPOSIT || type == TransactionType.TRANSFER_IN ? johnChecking : null,
                    amount, type, "Transaction #" + i);
        }
    }

    private void createTx(String ref, Account from, Account to, BigDecimal amount,
                          TransactionType type, String description) {
        Transaction tx = Transaction.builder()
                .reference(ref)
                .fromAccount(from)
                .toAccount(to)
                .amount(amount)
                .type(type)
                .status(TransactionStatus.COMPLETED)
                .description(description)
                .flagged(false)
                .createdAt(LocalDateTime.now().minusDays((int) (Math.random() * 30)))
                .build();
        transactionRepository.save(tx);
    }

    private void seedBeneficiaries(User john, User jane, User mike,
                                   Account janeAcc, Account mikeAcc, Account sarahAcc) {
        beneficiaryRepository.save(Beneficiary.builder().user(john).name("Jane Smith")
                .accountNumber(janeAcc.getAccountNumber()).bankName("Nova Bank").nickname("Jane").favorite(true).build());
        beneficiaryRepository.save(Beneficiary.builder().user(john).name("Mike Wilson")
                .accountNumber(mikeAcc.getAccountNumber()).bankName("Nova Bank").nickname("Mike").favorite(false).build());
        beneficiaryRepository.save(Beneficiary.builder().user(jane).name("Sarah Jones")
                .accountNumber(sarahAcc.getAccountNumber()).bankName("Nova Bank").nickname("Sarah").favorite(true).build());
        beneficiaryRepository.save(Beneficiary.builder().user(mike).name("John Doe")
                .accountNumber("NV1000000001").bankName("Nova Bank").nickname("John").favorite(false).build());
    }

    private void seedNotifications(User john, User jane, User admin) {
        notificationRepository.save(Notification.builder().user(john).title("Welcome to Nova Bank")
                .message("Your premium banking experience starts here.").type(NotificationType.SYSTEM).isRead(false).build());
        notificationRepository.save(Notification.builder().user(john).title("Transfer Successful")
                .message("Your transfer of $250.00 was completed.").type(NotificationType.TRANSFER).isRead(true).build());
        notificationRepository.save(Notification.builder().user(jane).title("Deposit Received")
                .message("A deposit of $3,200.00 was credited.").type(NotificationType.TRANSFER).isRead(false).build());
        notificationRepository.save(Notification.builder().user(admin).title("Admin Access")
                .message("You have admin privileges on Nova Bank.").type(NotificationType.SECURITY).isRead(true).build());
    }
}
