package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.Employee;
import com.example.bedmanagement.entity.User;
import com.example.bedmanagement.service.EmployeeService;
import com.example.bedmanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;   // ✅ 这个是缺少的
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;   // ✅ Map 实现类
import java.util.List;     // ✅ 列表类型
import java.util.Map;      // ✅ Map 接口

/**
 * 员工与用户管理控制器
 * 提供接口以获取员工列表和普通用户列表
 */
@RestController
@RequestMapping("/api")
@CrossOrigin
public class StaffController {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private UserService userService;

    /**
     * 获取所有员工信息
     * @return 包含员工数据的 Map 对象
     */
    @GetMapping("/employees")
    public Map<String, Object> getEmployees() {
        List<Employee> list = employeeService.getAllEmployees();
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", list);
        return result;
    }

    /**
     * 获取所有普通用户信息
     * @return 包含用户数据的 Map 对象
     */
    @GetMapping("/users")
    public Map<String, Object> getUsers() {
        List<User> list = userService.getAllUsers();
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", list);
        return result;
    }
}
