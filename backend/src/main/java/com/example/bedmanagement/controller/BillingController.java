package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.*;
import com.example.bedmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.smartcardio.Card;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    @Autowired
    private BillingRepository billingRepository;

    @Autowired
    private PaymentCardRepository paymentCardRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private BankCardRepository bankCardRepository;

    @Autowired
    private PaymentRecordRepository paymentRecordRepository;

    /**
     * 获取账单详情（通过billingId）
     */
    @GetMapping("/{billingId}")
    public ResponseEntity<?> getBillingById(@PathVariable String billingId) {
        Optional<Billing> optionalBilling = billingRepository.findById(billingId);
        if (optionalBilling.isEmpty()) {
            return ResponseEntity.status(404).body("账单不存在");
        }
        return ResponseEntity.ok(optionalBilling.get());
    }

    /**
     * 支付账单（简单模拟支付逻辑）
     */
    @PostMapping("/pay/{billingId}")
    public ResponseEntity<?> payBilling(
            @PathVariable String billingId,
            @RequestBody Map<String, Object> payload) {

        Optional<Billing> optionalBilling = billingRepository.findById(billingId);
        if (optionalBilling.isEmpty()) {
            return ResponseEntity.status(404).body("账单不存在");
        }
        Billing billing = optionalBilling.get();

        if ("PAID".equalsIgnoreCase(billing.getStatus())) {
            return ResponseEntity.status(400).body("账单已支付");
        }

        Object cardIdObj = payload.get("paymentCardId");
        Object amountObj = payload.get("actualAmount");
        if (cardIdObj == null || amountObj == null) {
            return ResponseEntity.badRequest().body("缺少支付卡ID或实际支付金额");
        }

        String paymentCardId = cardIdObj.toString();
        BigDecimal actualAmount = new BigDecimal(amountObj.toString());

        // 1️⃣ 查找患者支付卡
        Optional<PaymentCard> optionalCard = paymentCardRepository.findById(paymentCardId);
        if (optionalCard.isEmpty()) {
            return ResponseEntity.status(404).body("支付卡不存在");
        }
        PaymentCard card = optionalCard.get();

        if (card.getBalance().compareTo(actualAmount) < 0) {
            return ResponseEntity.status(400).body("余额不足");
        }

        // 2️⃣ 查找医院的收款银行卡（固定ID ac00101）
        Optional<BankCard> optionalHospitalCard = bankCardRepository.findById("ac00101");
        if (optionalHospitalCard.isEmpty()) {
            return ResponseEntity.status(404).body("医院账户不存在");
        }
        BankCard hospitalCard = optionalHospitalCard.get();

        // 3️⃣ 扣除支付卡余额
        card.setBalance(card.getBalance().subtract(actualAmount));
        card.setLastPaymentTime(LocalDateTime.now());
        paymentCardRepository.save(card);

        // 4️⃣ 增加医院账户余额
        hospitalCard.setBalance(hospitalCard.getBalance().add(actualAmount));
        hospitalCard.setLastTransactionAmount(actualAmount);
        hospitalCard.setLastTransactionTime(LocalDateTime.now());
        bankCardRepository.save(hospitalCard);

        // 5️⃣ 更新账单状态
        billing.setStatus("PAID");
        billing.setPaidAt(LocalDateTime.now());
        billing.setActualAmount(actualAmount);
        billing.setPaymentCardId(paymentCardId);
        billingRepository.save(billing);

        // 6️⃣ 更新对应预约的支付状态
        Optional<Appointment> optionalAppointment = appointmentRepository.findByBillingId(billingId);
        optionalAppointment.ifPresent(appointment -> {
            appointment.setPaymentStatus("PAID");
            appointmentRepository.save(appointment);
        });

        // 7️⃣ 新增支付记录
        PaymentRecord record = new PaymentRecord();
        record.setBillingId(billingId);
        record.setPayerCardId(paymentCardId); // 使用 PaymentCard ID
        record.setReceiverCardId("ac00101");  // 医院银行卡
        record.setAmount(actualAmount);
        record.setType("INCOME");
        record.setRemarks("账单支付 - " + billing.getHospitalName());
        paymentRecordRepository.save(record);

        return ResponseEntity.ok(Map.of(
                "message", "支付成功",
                "amount", actualAmount,
                "hospitalBalance", hospitalCard.getBalance()
        ));
    }


}
