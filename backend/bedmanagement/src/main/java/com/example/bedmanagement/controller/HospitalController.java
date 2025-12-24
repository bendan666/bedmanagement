package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.Hospital;
import com.example.bedmanagement.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/hospitals") // ✅ 改为复数，更符合 REST 规范
@CrossOrigin
public class HospitalController {

    @Autowired
    private HospitalService hospitalService;

    /**
     * 工具方法：创建一个医院对象
     */
    private Hospital createHospital(String hospitalName, String department, int count) {
        Hospital h = new Hospital();
        h.setId(UUID.randomUUID().toString().substring(0, 8)); // 截取前8位UUID
        h.setHospitalName(hospitalName);
        h.setDepartment(department);
        h.setStaffCount(count);
        return h;
    }

    /**
     * 获取所有医院数据（统一返回结构）
     */
    @GetMapping
    public Map<String, Object> getAllHospitals() {
        List<Hospital> hospitals = hospitalService.getAllHospitals();

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "获取成功");
        response.put("data", hospitals);
        return response;
    }
}
