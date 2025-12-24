package com.example.bedmanagement.entity;

import jakarta.persistence.*;

import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "payment_record")
public class PaymentRecord {

    @Id
    @Column(length = 36)
    private String id = UUID.randomUUID().toString();

    @Column(nullable = false)
    private String billingId;

    @Column(nullable = false)
    private String payerCardId; // PaymentCard（付款卡）

    @Column(nullable = false)
    private String receiverCardId; // BankCard（收款卡）

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(length = 20)
    private String type; // INCOME / EXPENSE

    private LocalDateTime createdTime = LocalDateTime.now();

    private String remarks;


    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getBillingId() {
        return billingId;
    }

    public void setBillingId(String billingId) {
        this.billingId = billingId;
    }

    public String getPayerCardId() {
        return payerCardId;
    }

    public void setPayerCardId(String payerCardId) {
        this.payerCardId = payerCardId;
    }

    public String getReceiverCardId() {
        return receiverCardId;
    }

    public void setReceiverCardId(String receiverCardId) {
        this.receiverCardId = receiverCardId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public LocalDateTime getCreatedTime() {
        return createdTime;
    }

    public void setCreatedTime(LocalDateTime createdTime) {
        this.createdTime = createdTime;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
