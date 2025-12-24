package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.Account;
import com.example.bedmanagement.entity.AuthCode;
import com.example.bedmanagement.entity.Employee;
import com.example.bedmanagement.entity.User;
import com.example.bedmanagement.repository.AccountRepository;
import com.example.bedmanagement.repository.AuthCodeRepository;
import com.example.bedmanagement.service.EmployeeService;
import com.example.bedmanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:5174" })
public class AuthController {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private UserService userService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private AuthCodeRepository authCodeRepository;

    /**
     * 登录接口（支持手机号或用户名）
     */
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> request) {
        String loginKey = request.get("loginKey"); // 用户名或手机号
        String password = request.get("password");

        Map<String, Object> result = new HashMap<>();

        if (loginKey == null || password == null || loginKey.isEmpty() || password.isEmpty()) {
            result.put("success", false);
            result.put("message", "账号或密码不能为空");
            return result;
        }

        Optional<Account> accountOpt = accountRepository.findByUsernameOrPhone(loginKey, loginKey);
        if (accountOpt.isEmpty()) {
            result.put("success", false);
            result.put("message", "账号不存在");
            return result;
        }

        Account account = accountOpt.get();

        if (!account.getPassword().equals(password)) {
            result.put("success", false);
            result.put("message", "密码错误");
            return result;
        }

        // 生成 token（示例）
        String token = UUID.randomUUID().toString();

        result.put("success", true);
        result.put("message", "登录成功");
        result.put("data", Map.of(
                "id", account.getId(),
                "username", account.getUsername(),
                "phone", account.getPhone(),
                "role", account.getRole(),
                "accessLevel", account.getAccessLevel(),
                "accessDescription", account.getAccessDescription(),
                "token", token
        ));

        return result;
    }

    /**
     * 注册接口
     * 支持带身份验证码注册员工 / 不带验证码注册普通用户
     */
    @PostMapping("/register")
    @Transactional
    public Map<String, Object> register(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String phone = request.get("phone");
        String password = request.get("password");
        String authCodeInput = request.get("authCode");
        String roleInput = request.get("role"); // 可选角色

        Map<String, Object> result = new HashMap<>();

        try {
            if (username == null || password == null || phone == null ||
                    username.isEmpty() || password.isEmpty() || phone.isEmpty()) {
                result.put("success", false);
                result.put("message", "用户名、手机号和密码不能为空");
                return result;
            }

            // 检查账号唯一性
            boolean exists = accountRepository.existsByUsernameOrPhone(username, phone);
            if (exists) {
                result.put("success", false);
                result.put("message", "用户名或手机号已存在");
                return result;
            }

            if (authCodeInput != null && !authCodeInput.isEmpty()) {
                // 使用验证码注册员工
                Optional<AuthCode> codeOpt = authCodeRepository.findByCode(authCodeInput);
                if (codeOpt.isEmpty()) {
                    result.put("success", false);
                    result.put("message", "身份验证码无效");
                    return result;
                }

                String resolvedRole = (roleInput != null && !roleInput.isBlank()) ? roleInput : "工作人员";

                // 映射权限等级
                int accessLevel;
                String accessDescription;
                switch (resolvedRole) {
                    case "管理员", "院长","系统维护工程师", "网络工程师", "数据分析师" -> {
                        accessLevel = 1;
                        accessDescription = "系统管理员";
                    }
                    case "科室主任", "主任医师", "实验室主任", "财务主管","副院长" -> {
                        accessLevel = 2;
                        accessDescription = "科室负责人";
                    }
                    case "主治医师", "住院医师", "助理医师", "主刀医师", "医助",
                         "心内医师", "影像医师", "放射技师", "核磁技师", "CT技师",
                         "药剂师", "药房管理员", "药师助理", "检验技师", "实验室助理",
                         "会计", "出纳", "审计员", "康复医师", "物理治疗师" -> {
                        accessLevel = 3;
                        accessDescription = "医务/财务人员";
                    }
                    case "护士", "助产士", "康复护士" -> {
                        accessLevel = 4;
                        accessDescription = "护理人员";
                    }
                    case "工作人员" -> { accessLevel = 6; accessDescription = "待审核员工"; }
                    default -> { accessLevel = 5; accessDescription = "普通用户"; }
                }

                // 1️⃣ 创建 Account
                Account account = new Account();
                account.setUsername(username);
                account.setPhone(phone);
                account.setPassword(password);
                account.setRole("工作人员");
                account.setTableName("employee");
                account.setAccessLevel(accessLevel);
                account.setAccessDescription(accessDescription);
                account = accountRepository.save(account);

                // 2️⃣ 创建 Employee
                Employee employee = new Employee();
                employee.setId(account.getId());
                employee.setUsername(username);
                employee.setPassword(password);
                employee.setRole(resolvedRole);
                employee.setPhone(phone);
                employee.setAccessLevel(accessLevel);
                employee.setAccessDescription(accessDescription);
                employee.setSkill(employee.getSkill());
                employeeService.save(employee);

                // 删除验证码
                authCodeRepository.delete(codeOpt.get());

                result.put("success", true);
                result.put("message", "员工注册成功");
                result.put("data", Map.of(
                        "username", username,
                        "phone", phone,
                        "role", resolvedRole,
                        "accessLevel", accessLevel,
                        "accessDescription", accessDescription
                ));
                return result;

            } else {
                // 普通用户注册
                int accessLevel = 5;
                String accessDescription = "普通用户";

                // 1️⃣ 创建 Account
                Account account = new Account();
                account.setUsername(username);
                account.setPhone(phone);
                account.setPassword(password);
                account.setRole("普通用户");
                account.setTableName("user");

                account.setAccessLevel(accessLevel);
                account.setAccessDescription(accessDescription);
                account = accountRepository.save(account);

                // 2️⃣ 创建 User
                User user = new User();
                user.setId(account.getId());
                user.setUsername(username);
                user.setPassword(password);
                user.setRole("普通用户");
                user.setPhone(phone); // ✅ 必须设置
                user.setAccessLevel(accessLevel);
                user.setAccessDescription(accessDescription);
                userService.save(user);

                result.put("success", true);
                result.put("message", "普通用户注册成功");
                result.put("data", Map.of(
                        "username", username,
                        "phone", phone,
                        "role", "普通用户",
                        "accessLevel", accessLevel,
                        "accessDescription", accessDescription
                ));
                return result;
            }

        } catch (DataIntegrityViolationException e) {
            e.printStackTrace(); // 输出详细异常
            result.put("success", false);
            result.put("message", "用户名或手机号已存在，请选择其他");
            throw e; // 重新抛出，让事务正确回滚
        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "注册失败：" + e.getMessage());
            throw new RuntimeException(e); // 包装成 RuntimeException，让事务回滚
        }
    }
}
