package com.novabank.service;

import com.novabank.dto.request.ChangePasswordRequest;
import com.novabank.dto.request.UpdateProfileRequest;
import com.novabank.dto.response.MessageResponse;
import com.novabank.dto.response.UserResponse;
import com.novabank.entity.User;
import com.novabank.exception.BadRequestException;
import com.novabank.exception.ResourceNotFoundException;
import com.novabank.mapper.EntityMapper;
import com.novabank.repository.RefreshTokenRepository;
import com.novabank.repository.UserRepository;
import com.novabank.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenRepository refreshTokenRepository;
    private final EntityMapper mapper;
    private final AuditService auditService;
    private final AppProperties appProperties;

    public UserResponse getProfile(Long userId) {
        User user = findUser(userId);
        return mapper.toUserResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUser(userId);
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        user = userRepository.save(user);
        auditService.log(user, "UPDATE_PROFILE", "USER", userId, "Profile updated");
        return mapper.toUserResponse(user);
    }

    @Transactional
    public MessageResponse changePassword(Long userId, ChangePasswordRequest request) {
        User user = findUser(userId);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        refreshTokenRepository.revokeAllByUserId(userId);
        auditService.log(user, "CHANGE_PASSWORD", "USER", userId, "Password changed");
        return MessageResponse.builder().message("Password changed successfully").build();
    }

    @Transactional
    public UserResponse uploadAvatar(Long userId, MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }
        User user = findUser(userId);
        Path uploadDir = Paths.get(appProperties.getUpload().getAvatarDir());
        Files.createDirectories(uploadDir);

        String extension = getExtension(file.getOriginalFilename());
        String filename = userId + "_" + UUID.randomUUID() + extension;
        Path filePath = uploadDir.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        user.setAvatarUrl("/uploads/avatars/" + filename);
        user = userRepository.save(user);
        return mapper.toUserResponse(user);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }
}
