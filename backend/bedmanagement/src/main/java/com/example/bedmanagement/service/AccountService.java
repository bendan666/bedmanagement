package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.Account;
import com.example.bedmanagement.repository.AccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AccountService {

    @Autowired
    private AccountRepository accountRepository;

    public Account save(Account account) {
        return accountRepository.save(account);
    }

    public Optional<Account> findByUsernameOrPhone(String key) {
        return accountRepository.findByUsernameOrPhone(key, key);
    }

    public boolean existsByUsernameOrPhone(String username, String phone) {
        return accountRepository.existsByUsernameOrPhone(username, phone);
    }
}
