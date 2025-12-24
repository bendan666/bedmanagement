package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.BankCard;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BankCardRepository extends JpaRepository<BankCard, String> {

    Optional<BankCard> findByUserId(String userId);

    Optional<BankCard> findByCardNumber(String cardNumber);
}
