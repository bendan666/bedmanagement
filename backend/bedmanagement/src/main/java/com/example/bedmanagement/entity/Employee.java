package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "employee")
public class Employee {

    @Id
    private String id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false, unique = true)
    private String phone; // 新增手机号字段，唯一约束

    private String role;

    private String name;
    private Integer age;
    @Column(name = "gender")
    private String gender;
    private String hospital;
    private String department;
    private String position;

    @Column(name = "access_level")
    private Integer accessLevel;

    private String accessDescription;
    private Boolean isActive = true;
    @Lob
    @Column(columnDefinition = "TEXT")
    private String skill;

}
