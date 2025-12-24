package com.example.bedmanagement.config;

import com.example.bedmanagement.entity.AuthCode;
import com.example.bedmanagement.repository.AuthCodeRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
public class AuthCodeInitializer {

    private final AuthCodeRepository authCodeRepository;
    private final SecureRandom random = new SecureRandom();
    private final String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    public AuthCodeInitializer(AuthCodeRepository authCodeRepository) {
        this.authCodeRepository = authCodeRepository;
    }

    @PostConstruct
    public void init() {
        if (authCodeRepository.count() > 0) return; // 避免重复初始化

        for (int i = 0; i < 100; i++) {
            authCodeRepository.save(new AuthCode(generateCode(8)));
        }
    }

    private String generateCode(int length) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }
}
