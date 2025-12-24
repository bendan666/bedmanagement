package com.example.bedmanagement.config;

import com.example.bedmanagement.entity.Employee;
import com.example.bedmanagement.repository.EmployeeRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer {

    private final EmployeeRepository employeeRepository;

    public DataInitializer(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @PostConstruct
    public void initAdmin() {
        employeeRepository.findByUsername("admin").ifPresentOrElse(
                user -> System.out.println("管理员已存在"),
                () -> {
                    Employee admin = new Employee();
                    admin.setUsername("admin");
                    admin.setPassword("123456");
                    admin.setRole("管理员");
                    admin.setAccessLevel(1);
                    admin.setAccessDescription("系统管理员");
                    employeeRepository.save(admin);
                    System.out.println("✅ 管理员已初始化：用户名 admin / 密码 123456");
                });
    }
}
