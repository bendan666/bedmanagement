package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "schedule")
public class Schedule {

    @Id
    @Column(length = 36)
    private String id = UUID.randomUUID().toString();

    /** 医生ID */
    @Column(nullable = false)
    private String doctorId;

    /** 日期（具体哪一天） */
    @Column(nullable = false)
    private LocalDate date;

    /** 星期几（1=周一，7=周日） */
    private Integer dayOfWeek;

    /** 时段类型：morning / afternoon / evening */
    @Column(length = 20)
    private String shiftType;

    /** 出诊开始时间 */
    private LocalTime startTime;

    /** 出诊结束时间 */
    private LocalTime endTime;

    /** 最大号源数量 */
    private Integer maxSlots;

    /** 已预约号源数量 */
    private Integer bookedSlots = 0; // 🆕 新增字段，默认0

    /** 可预约号源数量 */
    private Integer availableSlots;

    /** 排班状态：active / cancelled */
    private String status = "active";

    /** 是否为模板（用于每周自动生成） */
    private Boolean isTemplate = false;

    /** 所属科室 */
    private String department;

    /** 备注 */
    private String note;

    @Transient
    private String doctorName;

    @Transient
    private String hospital;

    /** 创建与更新时间 */
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    // --- 构造器 ---
    public Schedule() {
        this.availableSlots = this.maxSlots != null ? this.maxSlots : 0;
    }

    public String getHospital() {
        return hospital;
    }

    public void setHospital(String hospital) {
        this.hospital = hospital;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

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

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public Integer getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(Integer dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public String getShiftType() {
        return shiftType;
    }

    public void setShiftType(String shiftType) {
        this.shiftType = shiftType;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalTime endTime) {
        this.endTime = endTime;
    }

    public Integer getMaxSlots() {
        return maxSlots;
    }

    public void setMaxSlots(Integer maxSlots) {
        this.maxSlots = maxSlots;
        updateAvailableSlots();
    }

    public Integer getBookedSlots() {
        return bookedSlots;
    }

    public void setBookedSlots(Integer bookedSlots) {
        this.bookedSlots = bookedSlots;
        updateAvailableSlots();
    }

    public Integer getAvailableSlots() {
        return availableSlots;
    }

    public void setAvailableSlots(Integer availableSlots) {
        this.availableSlots = availableSlots;
    }

    public Boolean getIsTemplate() {
        return isTemplate;
    }

    public void setIsTemplate(Boolean isTemplate) {
        this.isTemplate = isTemplate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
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

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    /** 自动更新剩余号源数 */
    private void updateAvailableSlots() {
        if (maxSlots != null && bookedSlots != null) {
            this.availableSlots = Math.max(0, maxSlots - bookedSlots);
        } else if (maxSlots != null) {
            this.availableSlots = maxSlots;
        }
    }
}
