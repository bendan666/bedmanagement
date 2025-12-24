package com.example.bedmanagement.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "auth_code")
public class AuthCode {

    @Id
    @GeneratedValue
    private Long id;

    private String code; // 身份认证码

    public AuthCode() {}

    public AuthCode(String code) {
        this.code = code;
    }

    // getter/setter
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
}
