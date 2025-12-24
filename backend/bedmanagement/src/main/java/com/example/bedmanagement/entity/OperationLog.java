package com.example.bedmanagement.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "operation_log")
public class OperationLog {

    @Id
    @Column(length = 14)
    private String id;

    @Column(name = "employee_id")
    private String employeeId;

    @Column(nullable = false)
    private String role;

    @Column(name = "target_id")
    private String targetId;

    @Column(name = "target_type")
    private String targetType; // USER / EMPLOYEE / BED / MEDICAL_RECORD / PAYMENT_CARD 等

    @Column(name = "operation_type")
    private String operationType; // 新增、修改、删除、入院、出院、分配床位、充值、扣费等

    @Column(length = 200)
    private String description;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public OperationLog() {
        this.id = UUID.randomUUID().toString().replace("-", "").substring(0, 14);
        this.createdAt = LocalDateTime.now();
    }

    // ---------- Getter & Setter ----------

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getTargetId() {
        return targetId;
    }

    public void setTargetId(String targetId) {
        this.targetId = targetId;
    }

    public String getTargetType() {
        return targetType;
    }

    public void setTargetType(String targetType) {
        this.targetType = targetType;
    }

    public String getOperationType() {
        return operationType;
    }

    public void setOperationType(String operationType) {
        this.operationType = operationType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

