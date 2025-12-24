package com.example.bedmanagement.dto;

import lombok.Data;

import java.util.Map;

@Data
public class MedicalRecordRequestDTO {
    private String userId;
    private String name;
    private String gender;
    private String phone;
    private Integer age;
    private String identityNumber;
    private String doctorId;
    private String currentCondition;
    private String allergyHistory;
    private String advice;
    private String medications; // JSON 字符串
    private String totalPrice;  // ✅ 前端传来的药品总价
    private String billingId;
    private String appointmentId;
    private String admissionTime;

    // ✅ 新增床位相关字段
    private Map<String, Object> bedInfo;
}
