package com.example.bedmanagement.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "hospital")
public class Hospital {

    @Id
    @Column(length = 8)
    private String id; // UUID截取8位

    @Column(name = "hospital_name", nullable = false)
    private String hospitalName; // 医院名称

    @Column(name = "department", nullable = false)
    private String department; // 科室名称

    @Column(name = "staff_count", nullable = false)
    private Integer staffCount = 0; // 在职人数
}
