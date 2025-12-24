package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "payment_card")
public class PaymentCard {

    @Id
    @Column(length = 10)
    private String id;

    @Column(nullable = false, unique = true)
    private String userId;

    private BigDecimal balance;

    @Column(name = "has_insurance")
    private Boolean hasInsurance;

    private LocalDateTime insurancePurchaseDate; // 购买时间
    private LocalDateTime insuranceExpiryDate;   // 到期时间
    @Column(name = "last_payment_time")
    private LocalDateTime lastPaymentTime;

    @Column(name = "is_employee")
    private Boolean isEmployee; // ✅ 是否为职工（true=是，false=否）

    /**
     * 用户等级：
     * 普通用户（0-5w），VIP（5-20w），SVIP（20w以上）
     */
    @Column(name = "user_level", length = 10)
    private String userLevel;

    // ---------- 构造函数 ----------
    public PaymentCard() {
        this.id = UUID.randomUUID().toString().replace("-", "").substring(0, 10);
        this.balance = BigDecimal.ZERO;
        this.hasInsurance = false;
        this.isEmployee = false; // ✅ 默认非职工
        this.userLevel = "普通用户";
    }

    // ---------- Getter & Setter ----------


    public LocalDateTime getInsurancePurchaseDate() {
        return insurancePurchaseDate;
    }

    public void setInsurancePurchaseDate(LocalDateTime insurancePurchaseDate) {
        this.insurancePurchaseDate = insurancePurchaseDate;
    }

    public LocalDateTime getInsuranceExpiryDate() {
        return insuranceExpiryDate;
    }

    public void setInsuranceExpiryDate(LocalDateTime insuranceExpiryDate) {
        this.insuranceExpiryDate = insuranceExpiryDate;
    }

    public Boolean getEmployee() {
        return isEmployee;
    }

    public void setEmployee(Boolean employee) {
        isEmployee = employee;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    /**
     * 设置余额并根据余额自动更新用户等级
     */
    public void setBalance(BigDecimal balance) {
        this.balance = balance;
        updateUserLevel(); // 自动更新等级
    }

    public Boolean getHasInsurance() {
        return hasInsurance;
    }

    public void setHasInsurance(Boolean hasInsurance) {
        this.hasInsurance = hasInsurance;
    }

    public LocalDateTime getLastPaymentTime() {
        return lastPaymentTime;
    }

    public void setLastPaymentTime(LocalDateTime lastPaymentTime) {
        this.lastPaymentTime = lastPaymentTime;
    }

    public Boolean getIsEmployee() {
        return isEmployee;
    }

    public void setIsEmployee(Boolean isEmployee) {
        this.isEmployee = isEmployee;
    }

    public String getUserLevel() {
        return userLevel;
    }

    /**
     * 手动设置等级（一般不建议外部调用）
     */
    public void setUserLevel(String userLevel) {
        this.userLevel = userLevel;
    }

    // ---------- 内部逻辑 ----------
    /**
     * 根据 balance 自动计算等级：
     * 普通用户：余额 < 5万
     * VIP用户：余额 5万 - 20万
     * SVIP用户：余额 > 20万
     */
    private void updateUserLevel() {
        if (balance == null) {
            this.userLevel = "普通用户";
            return;
        }

        BigDecimal vipThreshold = new BigDecimal("50000");
        BigDecimal svipThreshold = new BigDecimal("200000");

        if (balance.compareTo(svipThreshold) > 0) {
            this.userLevel = "SVIP用户";
        } else if (balance.compareTo(vipThreshold) >= 0) {
            this.userLevel = "VIP用户";
        } else {
            this.userLevel = "普通用户";
        }
    }

    @Override
    public String toString() {
        return "PaymentCard{" +
                "id='" + id + '\'' +
                ", userId='" + userId + '\'' +
                ", balance=" + balance +
                ", hasInsurance=" + hasInsurance +
                ", lastPaymentTime=" + lastPaymentTime +
                ", isEmployee=" + isEmployee +
                ", userLevel='" + userLevel + '\'' +
                '}';
    }
}
