package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "medical_record")
public class MedicalRecord {

    @Id
    @Column(length = 11)
    private String id;

    @Column(nullable = false)
    private String userId;

    private String name;

    @Column(name = "gender")
    private String gender;

    private String phone;

    private Integer age;

    @Column(name = "identity_number")
    private String identityNumber;

    @Column(name = "current_condition")
    private String currentCondition;

    @Column(name = "allergy_history")
    private String allergyHistory;

    @Column(name = "admission_time")
    private LocalDateTime admissionTime;

    @Column(name = "discharge_time")
    private LocalDateTime dischargeTime;

    @Column(name = "doctor_id")
    private String doctorId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // ========= 新增字段 =========

    @Column(name = "advice")
    private String advice; // 医嘱

    @Column(name = "medications")
    private String medications; // 药物（可为JSON字符串）

    @Column(name = "hospitalized")
    private Boolean hospitalized; // 是否住院

    private String floor;
    private String building;

    @Column(name = "bed_id")
    private String bedId;

    @Column(name = "room_number")
    private String roomNumber;

    @Column(name = "bed_number")
    private String bedNumber;

    @Column(name = "bed_type")
    private String bedType;

    @Column(name = "bed_partition")
    private String bedPartition;

    @Column(name = "billing_id")
    private String billingId; // 关联账单ID


    public MedicalRecord() {
        this.id = generateId();
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    private String generateId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 11);
    }

    // ---------- Getter & Setter ----------

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getIdentityNumber() { return identityNumber; }
    public void setIdentityNumber(String identityNumber) { this.identityNumber = identityNumber; }

    public String getCurrentCondition() { return currentCondition; }
    public void setCurrentCondition(String currentCondition) { this.currentCondition = currentCondition; }

    public String getAllergyHistory() { return allergyHistory; }
    public void setAllergyHistory(String allergyHistory) { this.allergyHistory = allergyHistory; }

    public LocalDateTime getAdmissionTime() { return admissionTime; }
    public void setAdmissionTime(LocalDateTime admissionTime) { this.admissionTime = admissionTime; }

    public LocalDateTime getDischargeTime() { return dischargeTime; }
    public void setDischargeTime(LocalDateTime dischargeTime) { this.dischargeTime = dischargeTime; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    // ========= 新增字段 Getter / Setter =========

    public String getAdvice() { return advice; }
    public void setAdvice(String advice) { this.advice = advice; }

    public String getMedications() { return medications; }
    public void setMedications(String medications) { this.medications = medications; }

    public Boolean getHospitalized() { return hospitalized; }
    public void setHospitalized(Boolean hospitalized) { this.hospitalized = hospitalized; }

    public String getFloor() { return floor; }
    public void setFloor(String floor) { this.floor = floor; }

    public String getBuilding() { return building; }
    public void setBuilding(String building) { this.building = building; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getBedNumber() { return bedNumber; }
    public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }

    public String getBedType() { return bedType; }
    public void setBedType(String bedType) { this.bedType = bedType; }

    public String getBedPartition() { return bedPartition; }
    public void setBedPartition(String bedPartition) { this.bedPartition = bedPartition; }

    public String getBillingId() { return billingId; }
    public void setBillingId(String billingId) { this.billingId = billingId; }


    public String getBedId() {
        return bedId;
    }

    public void setBedId(String bedId) {
        this.bedId = bedId;
    }
}
