package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.BankCard;
import com.example.bedmanagement.repository.BankCardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

@Service
public class BankCardService {

    @Autowired
    private BankCardRepository bankCardRepository;

    /** 查询用户支付卡 */
    public BankCard getByUserId(String userId) {
        return bankCardRepository.findByUserId(userId).orElse(null);
    }

    /** 创建支付卡 */
    public BankCard createPaymentCard(String userId, boolean isEmployee) {
        BankCard card = new BankCard();
        card.setId(UUID.randomUUID().toString());
        card.setUserId(userId);
        card.setCardNumber(generateCardNumber());
        card.setBalance(BigDecimal.ZERO);
        card.setPin("000000"); // 初始 PIN，可修改
        card.setIsBlocked(false);
        card.setStatus("ACTIVE");
        return bankCardRepository.save(card);
    }

    /** 充值 */
    @Transactional
    public BankCard recharge(String cardNumber, String pin, double amount) {
        BankCard card = bankCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new RuntimeException("卡号不存在"));
        if (!card.getPin().equals(pin)) {
            throw new RuntimeException("PIN 错误");
        }
        card.setBalance(card.getBalance().add(BigDecimal.valueOf(amount)));
        card.setLastTransactionAmount(BigDecimal.valueOf(amount));
        card.setLastTransactionTime(java.time.LocalDateTime.now());
        return bankCardRepository.save(card);
    }

    /** 购买医保 */
    @Transactional
    public BankCard purchaseInsurance(String userId, double amount) {
        BankCard card = bankCardRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("用户支付卡不存在"));
        BigDecimal price = BigDecimal.valueOf(amount);
        if (card.getBalance().compareTo(price) < 0) {
            throw new RuntimeException("余额不足");
        }
        card.setBalance(card.getBalance().subtract(price));

        card.setLastTransactionAmount(price);
        card.setLastTransactionTime(java.time.LocalDateTime.now());
        return bankCardRepository.save(card);
    }

    /** 简单生成一个卡号（内部模拟） */
    private String generateCardNumber() {
        long num = (long) (Math.random() * 1_0000_0000_0000_0000L);
        return "6222" + String.format("%012d", num);
    }
}
