package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.PaymentCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentCardRepository extends JpaRepository<PaymentCard, String> {
    Optional<PaymentCard> findByUserId(String userId);
}
