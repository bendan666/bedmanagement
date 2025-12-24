package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.*;
import com.example.bedmanagement.repository.AccountRepository;
import com.example.bedmanagement.repository.ProfileReviewRepository;
import com.example.bedmanagement.service.EmployeeService;
import com.example.bedmanagement.service.HospitalService;
import com.example.bedmanagement.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class ProfileController {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private EmployeeService employeeService;
    @Autowired
    private HospitalService hospitalService;

    @Autowired
    private UserService userService;
    @Autowired
    private ProfileReviewRepository profileReviewRepository;

    @Autowired
    private ObjectMapper objectMapper;
    /**
     * 获取当前用户个人信息
     * 根据 account.role 和 accessLevel 自动判断是 user 还是 employee
     */
    @PutMapping("/basic/{username}")
    public Map<String, Object> updateBasicInfo(@PathVariable String username,
                                               @RequestBody Map<String, Object> requestData) {
        Map<String, Object> result = new HashMap<>();
        try {
            String name = (String) requestData.get("name");

            Object ageObj = requestData.get("age");
            Integer age = null;
            if (ageObj != null) {
                if (ageObj instanceof Number) {
                    age = ((Number) ageObj).intValue();
                } else {
                    age = Integer.parseInt(ageObj.toString());
                }
            }

            String gender = (String) requestData.get("gender"); // ✅ 新增 gender
            String skill = (String) requestData.get("skill");   // ✅ 已有 skill

            // 判断是职工还是普通用户
            Employee employee = employeeService.getEmployeeByUsername(username);
            User user = userService.getUserByUsername(username);

            if (employee == null && user == null) {
                result.put("success", false);
                result.put("message", "未找到该用户");
                return result;
            }

            if (employee != null) {
                if (name != null) employee.setName(name);
                if (age != null) employee.setAge(age);
                if (gender != null) employee.setGender(gender); // ✅ 更新 gender
                if (skill != null) employee.setSkill(skill);     // ✅ 更新 skill
                employeeService.save(employee);
            } else {
                if (name != null) user.setName(name);
                if (age != null) user.setAge(age);
                if (gender != null) user.setGender(gender);      // ✅ 更新 gender
                userService.save(user);
            }

            result.put("success", true);
            result.put("message", "基本信息已更新");
        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "服务器异常：" + e.getMessage());
        }
        return result;
    }




    @GetMapping("/profile")
    public Map<String, Object> getProfile(@RequestParam String username) {
        Map<String, Object> result = new HashMap<>();

        try {
            // 1️⃣ 从 Account 表查账号信息
            Optional<Account> accountOpt = accountRepository.findByUsername(username);
            if (accountOpt.isEmpty()) {
                result.put("success", false);
                result.put("message", "账号不存在");
                return result;
            }

            Account account = accountOpt.get();
            String role = account.getRole();
            Integer accessLevel = account.getAccessLevel();

            // 2️⃣ 根据角色或 accessLevel 决定查哪个表
            if (accessLevel == 1 || accessLevel == 2 || accessLevel == 3 ||
                    accessLevel == 4 || accessLevel == 6) {

                Employee emp = employeeService.getEmployeeByUsername(username);
                if (emp == null) {
                    result.put("success", false);
                    result.put("message", "职工信息不存在");
                } else {
                    result.put("success", true);
                    result.put("data", emp);
                }

            } else if (accessLevel == 5) {

                User user = userService.getUserByUsername(username);
                if (user == null) {
                    result.put("success", false);
                    result.put("message", "用户信息不存在");
                } else {
                    result.put("success", true);
                    result.put("data", user);
                }

            } else {
                result.put("success", false);
                result.put("message", "无效的用户类型");
            }

        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "服务器异常：" + e.getMessage());
        }

        return result;
    }
    @GetMapping("/profile/id")
    public Map<String, Object> getProfileById(@RequestParam String id) {
        Map<String, Object> result = new HashMap<>();

        try {
            // 1️⃣ 从 Account 表查账号信息
            Optional<Account> accountOpt = accountRepository.findById(id);
            if (accountOpt.isEmpty()) {
                result.put("success", false);
                result.put("message", "账号不存在");
                return result;
            }

            Account account = accountOpt.get();
            String username = account.getUsername();
            Integer accessLevel = account.getAccessLevel();

            // 2️⃣ 根据 accessLevel 判断是职工还是普通用户
            if (accessLevel == 1 || accessLevel == 2 || accessLevel == 3 ||
                    accessLevel == 4 || accessLevel == 6) {

                Employee emp = employeeService.getEmployeeByUsername(username);
                if (emp == null) {
                    result.put("success", false);
                    result.put("message", "职工信息不存在");
                } else {
                    result.put("success", true);
                    result.put("data", emp);
                }

            } else if (accessLevel == 5) {

                User user = userService.getUserByUsername(username);
                if (user == null) {
                    result.put("success", false);
                    result.put("message", "用户信息不存在");
                } else {
                    result.put("success", true);
                    result.put("data", user);
                }

            } else {
                result.put("success", false);
                result.put("message", "无效的用户类型");
            }

        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "服务器异常：" + e.getMessage());
        }

        return result;
    }



    /**
     * 提交修改申请
     * 🔹 不管用户名是否修改，都存储在 changesJson 中
     */
    @PostMapping("/review")
    public Map<String, Object> submitProfileForReview(
            @RequestBody Map<String, Object> requestData) {

        Map<String, Object> result = new HashMap<>();
        try {
            String username = (String) requestData.get("original_username");
            String jsonString = objectMapper.writeValueAsString(requestData);

            // 1️⃣ 删除原有审核记录（如果存在）
            profileReviewRepository.findByOriginalUsername(username)
                    .ifPresent(profileReviewRepository::delete);

            // 2️⃣ 新建并保存新的审核记录
            ProfileReview review = new ProfileReview(username, jsonString);
            profileReviewRepository.save(review);

            result.put("success", true);
            result.put("message", "已提交管理员审核");
        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "提交失败：" + e.getMessage());
        }

        return result;
    }

    @GetMapping("/review/{originalUsername}")
    public Map<String, Object> getProfileReview(@PathVariable String originalUsername) {
        Map<String, Object> result = new HashMap<>();
        try {
            Optional<ProfileReview> reviewOpt = profileReviewRepository.findByOriginalUsername(originalUsername);
            if (reviewOpt.isPresent()) {
                ProfileReview review = reviewOpt.get();

                // ✅ 解析 changesJson
                Map<String, Object> changes = new ObjectMapper().readValue(review.getChangesJson(), Map.class);

                // ✅ 构造返回数据（包含所有字段）
                Map<String, Object> reviewData = new HashMap<>();
                reviewData.put("id", review.getId());
                reviewData.put("originalUsername", review.getOriginalUsername());
                reviewData.put("status", review.getStatus());
                reviewData.put("createdAt", review.getCreatedAt());
                reviewData.put("completedAt", review.getCompletedAt());
                reviewData.put("changes", changes);

                result.put("success", true);
                result.put("data", reviewData);
            } else {
                result.put("success", false);
                result.put("message", "未找到待审核信息");
            }
        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "查询失败：" + e.getMessage());
        }
        return result;
    }
    @PutMapping("/updatereview/{username}")
    public Map<String, Object> updateProfileReview(
            @PathVariable String username,
            @RequestBody Map<String, Object> requestData) {

        Map<String, Object> result = new HashMap<>();
        try {
            ProfileReview review = profileReviewRepository.findByOriginalUsername(username)
                    .orElseThrow(() -> new RuntimeException("未找到审核记录"));

            String status = (String) requestData.get("status");
            if (status == null || (!status.equals("APPROVED") && !status.equals("REJECTED"))) {
                throw new RuntimeException("无效的审核状态");
            }

            review.setStatus(status);
            review.setCompletedAt(LocalDateTime.now());

            // ✅ 审核拒绝时，同时处理 reason 和修改内容
            if ("REJECTED".equals(status)) {
                Object changesJson = requestData.get("changes_json");
                Object changes = requestData.get("changes");

                if (changesJson != null) {
                    review.setChangesJson(changesJson.toString());
                } else if (changes != null) {
                    review.setChangesJson(changes.toString()); // ✅ 支持前端传 changes
                }
            }

            profileReviewRepository.save(review);

            result.put("success", true);
            result.put("message", "审核记录已更新");
        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "更新失败：" + e.getMessage());
        }
        return result;
    }


    @Transactional
    @PutMapping("/account/{id}")
    public Map<String, Object> updateAccount(@PathVariable String id,
                                             @RequestBody Map<String, Object> requestData) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 1️⃣ 查找账号
            Optional<Account> accountOpt = accountRepository.findById(id);
            if (accountOpt.isEmpty()) {
                result.put("success", false);
                result.put("message", "账号不存在");
                return result;
            }

            Account account = accountOpt.get();

            // 2️⃣ 更新 Account 表中的 role 和 accessLevel
            if (requestData.containsKey("role")) {
                account.setRole((String) requestData.get("role"));
            }

            if (requestData.containsKey("accessLevel")) {
                Object lvlObj = requestData.get("accessLevel");
                Integer accessLevel = null;

                if (lvlObj instanceof Number) {
                    accessLevel = ((Number) lvlObj).intValue();
                } else if (lvlObj instanceof String) {
                    try {
                        accessLevel = Integer.valueOf((String) lvlObj);
                    } catch (NumberFormatException e) {
                        throw new RuntimeException("无效的 accessLevel 值: " + lvlObj);
                    }
                }

                if (accessLevel != null) {
                    account.setAccessLevel(accessLevel);
                }
            }

            // 👇 新增：如果 accessDescription 应随 role 变化而更新
            if (account.getRole() != null) {
                String accessDescription = getAccessDescriptionByRole(account.getRole());
                account.setAccessDescription(accessDescription);
            }

            // 3️⃣ 更新 Employee 或 User 对应字段
            String username = account.getUsername();
            Employee employee = employeeService.getEmployeeByUsername(username);
            User user = userService.getUserByUsername(username);

            if (employee != null) {
                String oldHospital = employee.getHospital();
                String oldDepartment = employee.getDepartment();

                // 同步 Account 的角色/权限等级
                if (account.getRole() != null) employee.setRole(account.getRole());
                if (account.getAccessLevel() != null) employee.setAccessLevel(account.getAccessLevel());

                if (account.getRole() != null) {
                    String accessDescription = getAccessDescriptionByRole(account.getRole());
                    employee.setAccessDescription(accessDescription);
                }

                // 记录是否修改了用户名或电话
                boolean usernameChanged = false;
                boolean phoneChanged = false;

                // 遍历更新字段
                for (Map.Entry<String, Object> entry : requestData.entrySet()) {
                    String key = entry.getKey();
                    Object value = entry.getValue();
                    if (value == null) continue;

                    switch (key) {
                        case "username":
                            employee.setUsername((String) value);
                            usernameChanged = true;
                            break;
                        case "phone":
                            employee.setPhone((String) value);
                            phoneChanged = true;
                            break;
                        case "position":
                            employee.setPosition((String) value);
                            break;
                        case "department":
                            employee.setDepartment((String) value);
                            break;
                        case "hospital":
                            employee.setHospital((String) value);
                            break;
                    }
                }

                // 👇 同步修改到 Account
                if (usernameChanged) {
                    account.setUsername(employee.getUsername());
                }
                if (phoneChanged) {
                    account.setPhone(employee.getPhone());
                }

                // 👇 新科室统计逻辑
                String newHospital = employee.getHospital();
                String newDepartment = employee.getDepartment();

                if (newHospital != null && newDepartment != null &&
                        (!Objects.equals(oldHospital, newHospital) || !Objects.equals(oldDepartment, newDepartment))) {

                    // 减旧科室人数（仅当老科室存在时）
                    if (oldHospital != null && oldDepartment != null) {
                        Hospital old = hospitalService.getByHospitalAndDepartment(oldHospital, oldDepartment);
                        if (old != null && old.getStaffCount() > 0) {
                            old.setStaffCount(old.getStaffCount() - 1);
                            hospitalService.save(old);
                        }
                    }

                    // 加新科室人数
                    Hospital nw = hospitalService.getByHospitalAndDepartment(newHospital, newDepartment);
                    if (nw != null) {
                        nw.setStaffCount(nw.getStaffCount() + 1);
                        hospitalService.save(nw);
                    }
                }

                employeeService.save(employee);
            }

            else if (user != null) {
                boolean usernameChanged = false;
                boolean phoneChanged = false;

                if (account.getRole() != null) user.setRole(account.getRole());
                if (account.getAccessLevel() != null) user.setAccessLevel(account.getAccessLevel());

                for (Map.Entry<String, Object> entry : requestData.entrySet()) {
                    String key = entry.getKey();
                    Object value = entry.getValue();
                    if (value == null) continue;

                    switch (key) {
                        case "username":
                            user.setUsername((String) value);
                            usernameChanged = true;
                            break;
                        case "phone":
                            user.setPhone((String) value);
                            phoneChanged = true;
                            break;
                        case "roomNumber":
                            user.setRoomNumber((String) value);
                            break;
                        case "bedNumber":
                            user.setBedNumber((String) value);
                            break;
                        case "hospital":
                            user.setHospital((String) value);
                            break;
                    }
                }

                // 👇 同步修改到 Account
                if (usernameChanged) {
                    account.setUsername(user.getUsername());
                }
                if (phoneChanged) {
                    account.setPhone(user.getPhone());
                }

                userService.save(user);
            }

            // 最后统一保存 Account
            accountRepository.save(account);

            result.put("success", true);
            result.put("message", "账号及信息更新成功");

        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "更新失败：" + e.getMessage());
        }
        return result;
    }



    /**
     * ✅ 根据角色自动判断 accessDescription
     */
    private String getAccessDescriptionByRole(String role) {
        if (role == null) return "未知";

        return switch (role) {
            // === 管理与系统类 ===
            case "管理员", "系统维护工程师", "网络工程师", "数据维护师",
                 "信息科主任", "院长", "副院长" ->
                    "管理与系统人员";

            // === 医务人员类 ===
            case "教授", "副教授", "科室主任", "主任医师", "副主任医师",
                 "主治医生", "主治医师", "住院医师", "助理医师", "主刀医师",
                 "急诊医师", "心内医师", "影像医师", "放射技师", "核磁技师",
                 "CT技师", "B超医生", "牙科医生", "视光师", "听力技师",
                 "皮肤治疗师", "防控专员", "ICU医生", "病理技师", "检验医师",
                 "实验助理", "信息管理员" ->
                    "医务人员";

            // === 护理类 ===
            case "护士长", "护士", "急诊护士长", "康复护士", "助产士", "牙科助理", "手术助理" ->
                    "护理人员";

            // === 财务类 ===
            case "财务主管", "会计", "出纳", "审计员", "财务分析师", "预算专员" ->
                    "财务人员";

            // === 检验 / 实验类 ===
            case "检验技师", "实验室主任", "实验室助理", "化验员" ->
                    "检验/实验人员";

            // === 药房类 ===
            case "药剂师", "主管药师", "药房管理员", "药师助理" ->
                    "药房人员";

            // === 康复类 ===
            case "康复医师", "物理治疗师", "康复治疗师" ->
                    "康复治疗人员";

            // === 麻醉与急诊类 ===
            case "麻醉师", "麻醉助理", "急诊医助" ->
                    "麻醉与急诊人员";

            // === 行政 / 其他类 ===
            case "普通职员", "实习医生", "研究员" ->
                    "其他人员";

            default -> "其他人员";
        };
    }








}
