package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "appointment_slot")
public class AppointmentSlot {

    @Id
    @Column(length = 36)
    private String id = UUID.randomUUID().toString();

    /** 对应的排班ID */
    @Column(nullable = false)
    private String scheduleId;

    /** 医生ID（方便查询） */
    @Column(nullable = false)
    private String doctorId;

    /** 号源日期与时间段 */
    @Column(nullable = false)
    private LocalDate date;
    private LocalTime startTime;
    private LocalTime endTime;

    /** 当前号源状态：available / booked / cancelled */
    private String status = "available";

    /** 已预约的用户ID（如果有） */
    private String bookedUserId;

    // --- Getters & Setters ---
    public String getId() {
        return id;
    }

    public String getScheduleId() {
        return scheduleId;
    }

    public void setScheduleId(String scheduleId) {
        this.scheduleId = scheduleId;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getBookedUserId() {
        return bookedUserId;
    }

    public void setBookedUserId(String bookedUserId) {
        this.bookedUserId = bookedUserId;
    }
}
