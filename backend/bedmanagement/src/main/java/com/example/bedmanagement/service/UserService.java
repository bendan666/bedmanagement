package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.Employee;
import com.example.bedmanagement.entity.User;
import com.example.bedmanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    /**
     * 通过用户名查询用户
     */
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username).orElse(null);
    }
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }
    public Optional<User> findByPhone(String phone) {
        return userRepository.findByPhone(phone);
    }
    /**
     * 判断用户名是否已存在（用于注册时防重复）
     */
    public boolean existsByUsername(String username) {
        return userRepository.findByUsername(username).isPresent();
    }

    /**
     * 保存用户信息（新增或更新）
     */
    public User save(User user) {
        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
