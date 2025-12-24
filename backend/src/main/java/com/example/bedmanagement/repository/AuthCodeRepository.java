package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.AuthCode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthCodeRepository extends JpaRepository<AuthCode, Long> {
    Optional<AuthCode> findByCode(String code);
    void deleteByCode(String code);
}
