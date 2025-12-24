package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "billing")
public class Billing {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "user_id", nullable = false)
    private String userId; // 患者/职工ID

    @Column(name = "user_name", nullable = false)
    private String name; // 用户姓名

    @Column(name = "consult_fee")
    private BigDecimal consultFee; // 诊查费

    @Column(name = "medicine_fee")
    private BigDecimal medicineFee; // 药品费用

    @Column(name = "hospital_fee")
    private BigDecimal hospitalFee; // 住院费用（未住院可为0）

    @Column(name = "misc_fee")
    private BigDecimal miscFee; // 杂项费用

    @Column(name = "total_amount")
    private BigDecimal totalAmount; // 总金额，系统计算

    @Column(name = "has_hospitalized")
    private Boolean hasHospitalized; // 是否住院

    @Column(name = "created_at")
    private LocalDateTime createdAt; // 账单生成时间

    @Column(name = "paid_at")
    private LocalDateTime paidAt; // 支付时间

    @Column(name = "status")
    private String status; // 状态：UNPAID, PAID, CANCELED

    @Column(name = "remark")
    private String remark; // 备注信息

    @Column(name = "department")
    private String department; // 所属科室

    @Column(name = "payment_card_id")
    private String paymentCardId; // 支付卡ID

    @Column(name = "hospital_name")
    private String hospitalName; // 收款方（医院名称）

    @Column(name = "refund_amount")
    private BigDecimal refundAmount; // 退款金额（默认0）

    @Column(name = "schedule_id")
    private String scheduleId;

    @Column(name = "actual_amount")
    private  BigDecimal actualAmount;
    public String getScheduleId() {
        return scheduleId;
    }

    public void setScheduleId(String scheduleId) {
        this.scheduleId = scheduleId;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public BigDecimal getActualAmount() {
        return actualAmount;
    }

    public void setActualAmount(BigDecimal actualAmount) {
        this.actualAmount = actualAmount;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getConsultFee() {
        return consultFee;
    }

    public void setConsultFee(BigDecimal consultFee) {
        this.consultFee = consultFee;
    }

    public BigDecimal getMedicineFee() {
        return medicineFee;
    }

    public void setMedicineFee(BigDecimal medicineFee) {
        this.medicineFee = medicineFee;
    }

    public BigDecimal getHospitalFee() {
        return hospitalFee;
    }

    public void setHospitalFee(BigDecimal hospitalFee) {
        this.hospitalFee = hospitalFee;
    }

    public BigDecimal getMiscFee() {
        return miscFee;
    }

    public void setMiscFee(BigDecimal miscFee) {
        this.miscFee = miscFee;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public Boolean getHasHospitalized() {
        return hasHospitalized;
    }

    public void setHasHospitalized(Boolean hasHospitalized) {
        this.hasHospitalized = hasHospitalized;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }

    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getPaymentCardId() {
        return paymentCardId;
    }

    public void setPaymentCardId(String paymentCardId) {
        this.paymentCardId = paymentCardId;
    }

    public String getHospitalName() {
        return hospitalName;
    }

    public void setHospitalName(String hospitalName) {
        this.hospitalName = hospitalName;
    }

    public BigDecimal getRefundAmount() {
        return refundAmount;
    }

    public void setRefundAmount(BigDecimal refundAmount) {
        this.refundAmount = refundAmount;
    }
}
