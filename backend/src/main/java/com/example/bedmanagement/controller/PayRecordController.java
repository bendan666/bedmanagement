package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.BankCard;
import com.example.bedmanagement.entity.PaymentRecord;
import com.example.bedmanagement.repository.BankCardRepository;
import com.example.bedmanagement.repository.PaymentRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/payrecords")
public class PayRecordController {

    @Autowired
    private PaymentRecordRepository payRecordRepository;

    @Autowired
    private BankCardRepository bankCardRepository;

    @GetMapping
    public ResponseEntity<List<PaymentRecord>> getAllRecords() {
        Sort sort = Sort.by(Sort.Direction.DESC, "createdTime"); // 关键：Direction.DESC
        List<PaymentRecord> records = payRecordRepository.findAll(sort);
        return ResponseEntity.ok(records);
    }
    // ✅ 获取 id 为 ac00101 的银行卡
    @GetMapping("/default")
    public BankCard getDefaultBankCard() {
        String targetId = "ac00101";
        BankCard card = bankCardRepository.findById(targetId)
                .orElseThrow(() -> new RuntimeException("未找到ID为 " + targetId + " 的银行卡"));

        // ✅ 清空敏感字段
        card.setPin(null);

        return card;
    }

}
