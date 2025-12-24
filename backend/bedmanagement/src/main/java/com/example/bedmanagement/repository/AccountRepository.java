package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, String> {

    Optional<Account> findByUsernameOrPhone(String username, String phone);

    Optional<Account> findByUsername(String username);

    @Override
    Optional<Account> findById(String id);

    boolean existsByUsernameOrPhone(String username, String phone);
}
