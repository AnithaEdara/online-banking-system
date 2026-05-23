package com.novabank.service;

import com.novabank.dto.request.*;
import com.novabank.dto.response.AuthResponse;
import com.novabank.dto.response.MessageResponse;
import com.novabank.dto.response.UserResponse;
import com.novabank.entity.*;
import com.novabank.entity.enums.NotificationType;
import com.novabank.entity.enums.RoleName;
import com.novabank.exception.BadRequestException;
import com.novabank.exception.ResourceNotFoundException;
import com.novabank.exception.UnauthorizedException;
import com.novabank.mapper.EntityMapper;
import com.novabank.repository.*;
import com.novabank.security.JwtService;
import com.novabank.security.UserPrincipal;
import com.novabank.util.AppUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EntityMapper mapper;
    private final AuditService auditService;
    private final NotificationService notificationService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already exists");
        }

        Role userRole = roleRepository.findByName(RoleName.USER)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found"));

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phone(request.getPhone())
                .emailVerified(false)
                .active(true)
                .frozen(false)
                .roles(Set.of(userRole))
                .build();

        user = userRepository.save(user);
        createEmailVerificationToken(user);
        auditService.log(user, "REGISTER", "USER", user.getId(), "User registered");
        notificationService.createNotification(user.getId(), "Welcome to Nova Bank",
                "Your account has been created successfully.", NotificationType.SYSTEM);

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getActive()) {
            throw new UnauthorizedException("Account is deactivated");
        }

        auditService.log(user, "LOGIN", "USER", user.getId(), "User logged in");
        notificationService.createNotification(user.getId(), "Login Alert",
                "New login detected on your account.", NotificationType.LOGIN);

        return buildAuthResponse(user);
    }

    @Transactional
    public void logout(Long userId) {
        refreshTokenRepository.revokeAllByUserId(userId);
        User user = userRepository.findById(userId).orElseThrow();
        auditService.log(user, "LOGOUT", "USER", userId, "User logged out");
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String hash = hashToken(request.getRefreshToken());
        RefreshToken refreshToken = refreshTokenRepository.findByTokenHashAndRevokedFalse(hash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (refreshToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new UnauthorizedException("Refresh token expired");
        }

        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);

        User user = refreshToken.getUser();
        return buildAuthResponse(user);
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Email not found"));

        String token = AppUtils.generateToken();
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .user(user)
                .token(token)
                .expiresAt(LocalDateTime.now().plusHours(1))
                .used(false)
                .build();
        passwordResetTokenRepository.save(resetToken);

        log.info("[MOCK EMAIL] Password reset token for {}: {}", user.getEmail(), token);
        auditService.log(user, "FORGOT_PASSWORD", "USER", user.getId(), "Password reset requested");

        return MessageResponse.builder()
                .message("Password reset link sent to email (mock)")
                .token(token)
                .build();
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenAndUsedFalse(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token expired");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        resetToken.setUsed(true);
        userRepository.save(user);
        passwordResetTokenRepository.save(resetToken);
        refreshTokenRepository.revokeAllByUserId(user.getId());

        auditService.log(user, "RESET_PASSWORD", "USER", user.getId(), "Password reset completed");
        notificationService.createNotification(user.getId(), "Password Changed",
                "Your password was reset successfully.", NotificationType.SECURITY);

        return MessageResponse.builder().message("Password reset successful").build();
    }

    @Transactional
    public MessageResponse verifyEmail(VerifyEmailRequest request) {
        EmailVerificationToken token = emailVerificationTokenRepository.findByTokenAndUsedFalse(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid verification token"));

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Verification token expired");
        }

        User user = token.getUser();
        user.setEmailVerified(true);
        token.setUsed(true);
        userRepository.save(user);
        emailVerificationTokenRepository.save(token);

        return MessageResponse.builder().message("Email verified successfully").build();
    }

    @Transactional
    public MessageResponse resendVerification(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getEmailVerified()) {
            throw new BadRequestException("Email already verified");
        }
        String token = createEmailVerificationToken(user);
        log.info("[MOCK EMAIL] Verification token for {}: {}", user.getEmail(), token);
        return MessageResponse.builder()
                .message("Verification email sent (mock)")
                .token(token)
                .build();
    }

    private String createEmailVerificationToken(User user) {
        String token = AppUtils.generateToken();
        EmailVerificationToken verificationToken = EmailVerificationToken.builder()
                .user(user)
                .token(token)
                .expiresAt(LocalDateTime.now().plusDays(1))
                .used(false)
                .build();
        emailVerificationTokenRepository.save(verificationToken);
        return token;
    }

    private AuthResponse buildAuthResponse(User user) {
        var roles = user.getRoles().stream().map(r -> r.getName().name()).collect(Collectors.toList());
        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = jwtService.generateAccessToken(principal, user.getId(), roles);
        String refreshTokenValue = AppUtils.generateToken();

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .tokenHash(hashToken(refreshTokenValue))
                .expiresAt(LocalDateTime.now().plusDays(7))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);

        UserResponse userResponse = mapper.toUserResponse(user);
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenValue)
                .tokenType("Bearer")
                .expiresIn(900)
                .user(userResponse)
                .build();
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new BadRequestException("Token hashing failed");
        }
    }
}
