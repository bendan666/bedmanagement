package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * 预约信息实体类
 */
@Entity
@Table(name = "appointment")
public class Appointment {

    @Id
    @Column(length = 36)
    private String id = UUID.randomUUID().toString(); // 主键 UUID

    @Column(nullable = false)
    private String patientId;

    @Column(nullable = false)
    private String patientName; // 病人姓名

    @Column(nullable = false)
    private String gender;

    @Column(nullable = false)
    private Integer patientAge;

    @Column(nullable = false, length = 20)
    private String patientPhone; // 病人手机号

    @Column(nullable = false)
    private String doctorId; // 医生ID

    @Column(nullable = false)
    private String doctorName; // 医生姓名

    @Column(nullable = false)
    private String scheduleId; // 排班ID

    @Column(nullable = false)
    private String hospital; // 医院名称

    @Column(nullable = false)
    private String department; // 科室名称

    @Column(nullable = false, length = 50)
    private String appointmentTime; // 预约时间段（例如 "08:00 - 10:00"）


    @Column(nullable = false)
    private Integer priority = 0; // 优先级：0=普通，1=VIP，2=SVIP

    @Column(nullable = false)
    private String paymentStatus = "unpaid"; // 支付状态：unpaid / paid / refunded

    @Column(nullable = false)
    private String status = "scheduled"; // 预约状态：scheduled=未就诊 / completed=已就诊 / cancelled=已取消 / no_show=迟到未就诊 / transferred=已转诊

    @Column
    private String consultationRoom; // 就诊诊室

    @Column
    private String transferToDoctorId; // 转诊医生ID

    @Column
    private String transferToDoctorName; // 转诊医生姓名

    @Column
    private String transferConsultationRoom; // 转诊诊室

    @Column(length = 255)
    private String cancelReason; // 取消预约原因

    private Double consultFee;

    @Column(length = 500)
    private String note; // 备注

    @Column(nullable = false)
    private LocalDateTime createdAt; // 创建时间

    @Column(nullable = false)
    private LocalDateTime updatedAt; // 更新时间


    // ✅ 新增字段：关联账单ID
    private String billingId;

    // getter & setter
    public String getBillingId() {
        return billingId;
    }

    public void setBillingId(String billingId) {
        this.billingId = billingId;
    }

    // --- 生命周期回调：自动维护时间 ---
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // --- Getter & Setter ---


    public Integer getPatientAge() {
        return patientAge;
    }

    public void setPatientAge(Integer patientAge) {
        this.patientAge = patientAge;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public Double getConsultFee() {
        return consultFee;
    }

    public void setConsultFee(Double consultFee) {
        this.consultFee = consultFee;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public String getPatientPhone() {
        return patientPhone;
    }

    public void setPatientPhone(String patientPhone) {
        this.patientPhone = patientPhone;
    }

    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getScheduleId() {
        return scheduleId;
    }

    public void setScheduleId(String scheduleId) {
        this.scheduleId = scheduleId;
    }

    public String getHospital() {
        return hospital;
    }

    public void setHospital(String hospital) {
        this.hospital = hospital;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getAppointmentTime() {
        return appointmentTime;
    }

    public void setAppointmentTime(String appointmentTime) {
        this.appointmentTime = appointmentTime;
    }

    public Integer getPriority() {
        return priority;
    }

    public void setPriority(Integer priority) {
        this.priority = priority;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getConsultationRoom() {
        return consultationRoom;
    }

    public void setConsultationRoom(String consultationRoom) {
        this.consultationRoom = consultationRoom;
    }

    public String getTransferToDoctorId() {
        return transferToDoctorId;
    }

    public void setTransferToDoctorId(String transferToDoctorId) {
        this.transferToDoctorId = transferToDoctorId;
    }

    public String getTransferToDoctorName() {
        return transferToDoctorName;
    }

    public void setTransferToDoctorName(String transferToDoctorName) {
        this.transferToDoctorName = transferToDoctorName;
    }

    public String getTransferConsultationRoom() {
        return transferConsultationRoom;
    }

    public void setTransferConsultationRoom(String transferConsultationRoom) {
        this.transferConsultationRoom = transferConsultationRoom;
    }

    public String getCancelReason() {
        return cancelReason;
    }

    public void setCancelReason(String cancelReason) {
        this.cancelReason = cancelReason;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }
}
