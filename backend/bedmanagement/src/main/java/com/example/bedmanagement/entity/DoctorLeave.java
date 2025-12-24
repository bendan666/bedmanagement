package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "doctor_leave")
public class DoctorLeave {

    @Id
    @Column(length = 36)
    private String id = UUID.randomUUID().toString();

    /** 医生ID */
    @Column(nullable = false)
    private String doctorId;

    /** 请假开始和结束日期 */
    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    /** 请假原因 */
    private String reason;

    /** 审批状态：pending / approved / rejected */
    private String status = "pending";

    // --- Getters & Setters ---
    public String getId() {
        return id;
    }

    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
