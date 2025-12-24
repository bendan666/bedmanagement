package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.Employee;
import com.example.bedmanagement.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    /**
     * 通过用户名查询职工
     */
    public Employee getEmployeeByUsername(String username) {
        return employeeRepository.findByUsername(username).orElse(null);
    }

    /**
     * 判断用户名是否已存在（用于注册时防重复）
     */
    public boolean existsByUsername(String username) {
        return employeeRepository.findByUsername(username).isPresent();
    }
    public Optional<Employee> findByUsername(String username) {
        return employeeRepository.findByUsername(username);
    }
    /**
     * 保存职工信息（新增或更新）
     */
    public Optional<Employee> findByPhone(String phone) {
        return employeeRepository.findByPhone(phone);
    }
    public Employee save(Employee employee) {
        return employeeRepository.save(employee);
    }
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

}
