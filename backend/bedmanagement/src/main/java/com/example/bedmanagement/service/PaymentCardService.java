package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.BankCard;
import com.example.bedmanagement.entity.PaymentCard;
import com.example.bedmanagement.repository.BankCardRepository;
import com.example.bedmanagement.repository.PaymentCardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class PaymentCardService {

    @Autowired
    private PaymentCardRepository paymentCardRepository;

    /** 通过 userId 查询支付卡 */

    public PaymentCard getByUserId(String id) {
        PaymentCard card = paymentCardRepository.findByUserId(id)
                .orElseThrow(() -> new RuntimeException("找不到该支付卡"));

        // 自动检测过期
        if (isInsuranceExpired(card)) {
            card.setHasInsurance(false);
            paymentCardRepository.save(card);
        }

        return card;
    }
    /**
     * 创建支付卡
     * @param userId 用户ID
     * @param isEmployee 是否职工（true 员工 / false 普通用户）
     * @return 新建或已存在的 PaymentCard
     */
    public PaymentCard createCard(String userId, boolean isEmployee) {
        // ✅ 先查是否已存在
        Optional<PaymentCard> existingOpt = paymentCardRepository.findByUserId(userId);
        if (existingOpt.isPresent()) {
            return existingOpt.get();
        }

        // ✅ 创建新的支付卡
        PaymentCard card = new PaymentCard();
        card.setUserId(userId);
        card.setBalance(BigDecimal.ZERO);
        card.setHasInsurance(false);
        card.setIsEmployee(isEmployee);

        return paymentCardRepository.save(card);
    }




    @Autowired
    private BankCardRepository bankCardRepository;

    /**
     * 从银行卡为支付卡充值
     * @param cardNumber 银行卡号
     * @param pin 密码
     * @param amount 充值金额
     */
    @Transactional
    public PaymentCard rechargeFromBankCard(String cardNumber, String pin, double amount) {
        BigDecimal rechargeAmount = BigDecimal.valueOf(amount);

        // 1️⃣ 查找银行卡
        BankCard bankCard = bankCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new RuntimeException("银行卡不存在"));

        // 2️⃣ 校验密码
        if (!bankCard.getPin().equals(pin)) {
            throw new RuntimeException("银行卡密码错误");
        }

        // 3️⃣ 校验状态
        if (!"ACTIVE".equalsIgnoreCase(bankCard.getStatus()) || Boolean.TRUE.equals(bankCard.getIsBlocked())) {
            throw new RuntimeException("银行卡不可用或已被冻结");
        }

        // 4️⃣ 校验余额
        if (bankCard.getBalance().compareTo(rechargeAmount) < 0) {
            throw new RuntimeException("银行卡余额不足");
        }

        // 5️⃣ 扣除银行卡余额
        bankCard.setBalance(bankCard.getBalance().subtract(rechargeAmount));
        bankCard.setLastTransactionAmount(rechargeAmount.negate()); // 负数表示支出
        bankCard.setLastTransactionTime(LocalDateTime.now());
        bankCard.setUpdatedTime(LocalDateTime.now());

        // 6️⃣ 查找用户对应的支付卡（用 userId 关联）
        PaymentCard paymentCard = paymentCardRepository.findByUserId(bankCard.getUserId())
                .orElseThrow(() -> new RuntimeException("用户支付卡不存在"));

        if (paymentCard.getBalance() == null) {
            paymentCard.setBalance(BigDecimal.ZERO);
        }

        // 7️⃣ 增加支付卡余额
        paymentCard.setBalance(paymentCard.getBalance().add(rechargeAmount));
        paymentCard.setLastPaymentTime(LocalDateTime.now());

        // 8️⃣ 根据余额升级用户等级（只升不降）
        BigDecimal balance = paymentCard.getBalance();
        String currentLevel = paymentCard.getUserLevel(); // 当前等级

        if (balance.compareTo(BigDecimal.valueOf(200_000)) >= 0 && !"SVIP".equals(currentLevel)) {
            paymentCard.setUserLevel("SVIP");
        } else if (balance.compareTo(BigDecimal.valueOf(50_000)) >= 0
                && !"VIP".equals(currentLevel)
                && !"SVIP".equals(currentLevel)) {
            paymentCard.setUserLevel("VIP");
        } else if (currentLevel == null) {
            paymentCard.setUserLevel("普通用户");
        }
// 如果当前等级已经高于应得等级，则不改变


        // 9️⃣ 保存两张表
        bankCardRepository.save(bankCard);
        paymentCardRepository.save(paymentCard);

        return paymentCard;
    }



    @Transactional
    public PaymentCard purchaseInsurance(String userId, double amount) {
        // 按 userId 查找支付卡（仓库方法应返回 Optional<PaymentCard>）
        PaymentCard card = paymentCardRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("用户支付卡不存在"));

        BigDecimal price = BigDecimal.valueOf(amount);

        if (card.getBalance() == null) {
            card.setBalance(BigDecimal.ZERO);
        }

        // 判断余额是否足够
        if (card.getBalance().compareTo(price) < 0) {
            throw new RuntimeException("余额不足，无法购买医保");
        }

        // 扣款
        card.setBalance(card.getBalance().subtract(price));

        // 标记已购买医保并设置购买/到期时间（有效期 1 年）
        card.setHasInsurance(true);
        card.setInsurancePurchaseDate(LocalDateTime.now());
        card.setInsuranceExpiryDate(LocalDateTime.now().plusYears(1));

        // 更新最后支付时间（你之前要在充值时更新这个字段）
        card.setLastPaymentTime(LocalDateTime.now());
        return paymentCardRepository.save(card);
    }


    // ✅ 检查医保是否过期
    public boolean isInsuranceExpired(PaymentCard card) {
        if (card.getHasInsurance() == null || !card.getHasInsurance()) {
            return true;
        }
        if (card.getInsuranceExpiryDate() == null) {
            return true;
        }
        return LocalDateTime.now().isAfter(card.getInsuranceExpiryDate());
    }

}
