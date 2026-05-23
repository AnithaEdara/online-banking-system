package com.novabank.util;

import com.novabank.dto.response.PageResponse;
import org.springframework.data.domain.Page;

import java.security.SecureRandom;
import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

public final class AppUtils {

    private static final SecureRandom RANDOM = new SecureRandom();

    private AppUtils() {}

    public static String generateAccountNumber() {
        return "NV" + String.format("%010d", RANDOM.nextInt(1_000_000_000));
    }

    public static String generateReference() {
        return "TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }

    public static String generateToken() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    public static <T, R> PageResponse<R> toPageResponse(Page<T> page, Function<T, R> mapper) {
        List<R> content = page.getContent().stream().map(mapper).collect(Collectors.toList());
        return PageResponse.<R>builder()
                .content(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }
}
