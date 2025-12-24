package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "profile_review")
public class ProfileReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // 🔹 每条修改申请的唯一 ID

    private String originalUsername; // 🔹 提交修改申请时的原用户名

    @Column(columnDefinition = "TEXT")
    private String changesJson; // 🔹 修改后的字段和值，JSON 字符串

    private String status; // PENDING / APPROVED / REJECTED

    private LocalDateTime createdAt; // 提交时间
    private LocalDateTime completedAt; // 审核完成时间（通过或拒绝）

    public ProfileReview() {}

    public ProfileReview(String originalUsername, String changesJson) {
        this.originalUsername = originalUsername;
        this.changesJson = changesJson;
        this.status = "PENDING";
        this.createdAt = LocalDateTime.now();
        this.completedAt = null;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getOriginalUsername() {
        return originalUsername;
    }

    public void setOriginalUsername(String originalUsername) {
        this.originalUsername = originalUsername;
    }

    public String getChangesJson() {
        return changesJson;
    }

    public void setChangesJson(String changesJson) {
        this.changesJson = changesJson;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
