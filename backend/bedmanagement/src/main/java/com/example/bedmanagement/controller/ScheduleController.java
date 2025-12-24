package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.Employee;
import com.example.bedmanagement.entity.Schedule;
import com.example.bedmanagement.repository.EmployeeRepository;
import com.example.bedmanagement.repository.ScheduleRepository;
import com.example.bedmanagement.service.ScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/schedule")
public class ScheduleController {

    @Autowired
    private ScheduleService scheduleService;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @PostMapping("/create")
    public ResponseEntity<?> createSchedule(@RequestBody Schedule schedule) {
        if (schedule.getDoctorId() == null || schedule.getDate() == null ||
                schedule.getStartTime() == null || schedule.getEndTime() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "缺少必要参数"));
        }

        boolean exists = scheduleRepository.existsOverlappingSchedule(
                schedule.getDoctorId(),
                schedule.getDate(),
                schedule.getStartTime(),
                schedule.getEndTime()
        );

        if (exists) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "该医生该日期时段已有排班，不能重复添加"));
        }

        schedule.setStatus("active");
        Schedule saved = scheduleService.createSchedule(schedule); // ✅ 改这里
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateSchedule(@PathVariable String id, @RequestBody Schedule updated) {
        Schedule existing = scheduleRepository.findById(id).orElse(null);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "排班不存在"));
        }

        existing.setDate(updated.getDate());
        existing.setShiftType(updated.getShiftType());
        existing.setStartTime(updated.getStartTime());
        existing.setEndTime(updated.getEndTime());
        existing.setMaxSlots(updated.getMaxSlots());
        existing.setNote(updated.getNote());
        existing.setDepartment(updated.getDepartment());

        Schedule saved = scheduleRepository.save(existing);
        return ResponseEntity.ok(saved);
    }


    @GetMapping
    public ResponseEntity<?> getSchedules(
            @RequestParam String doctorId,
            @RequestParam(required = false) String start,
            @RequestParam(required = false) String end) {

        List<Schedule> schedules;

        if (start != null && end != null) {
            LocalDate startDate = LocalDate.parse(start);
            LocalDate endDate = LocalDate.parse(end);
            schedules = scheduleRepository.findByDoctorIdAndDateBetween(doctorId, startDate, endDate);
        } else {
            schedules = scheduleRepository.findByDoctorId(doctorId);
        }

        for (Schedule schedule : schedules) {
            // 填充医生姓名
            Employee doctor = employeeRepository.findById(schedule.getDoctorId())
                    .orElse(null);
            if (doctor != null) {
                schedule.setDoctorName(doctor.getName());
                // ✅ 填充医院字段
                schedule.setHospital(doctor.getHospital());
            } else {
                schedule.setDoctorName("未知医生");
                schedule.setHospital("未知医院");
            }
        }

        return ResponseEntity.ok(schedules);
    }



    /**
     * 获取指定医生某周的排班
     * @param doctorId 医生 ID
     * @param startDate 周起始日期（格式 yyyy-MM-dd, 通常周一）
     * @return 排班列表
     */
    @GetMapping("/doctor/{doctorId}/week")
    public ResponseEntity<?> getWeeklySchedule(
            @PathVariable String doctorId,
            @RequestParam String startDate
    ) {
        try {
            LocalDate start = LocalDate.parse(startDate);
            List<Schedule> schedules = scheduleService.getDoctorWeeklySchedule(doctorId, start);
            return ResponseEntity.ok(schedules);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("获取排班失败: " + e.getMessage());
        }
    }


    @DeleteMapping("/{scheduleId}/cancel")
    public String cancelSchedule(@PathVariable String scheduleId) {
        scheduleService.cancelSchedule(scheduleId);
        return "Schedule cancelled successfully";
    }


    @PutMapping("/leave/{id}")
    public ResponseEntity<?> markLeave(@PathVariable String id) {
        try {
            Optional<Schedule> optional = scheduleRepository.findById(id);
            if (optional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "未找到对应排班"));
            }

            Schedule schedule = optional.get();
            schedule.setStatus("leave"); // 标记为请假
            schedule.setAvailableSlots(0); // 清空剩余号源
            scheduleRepository.save(schedule);

            return ResponseEntity.ok(Map.of("success", true, "message", "请假成功"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "服务器错误"));
        }
    }
    // 医生提交请假申请（已有，可以保留或更新）
    /**
     * 医生申请请假
     * 作用：
     *  1. 普通医生对自己的排班发起请假申请
     *  2. 只有状态为 active 或 rejected 的排班允许再次申请请假
     *  3. 将排班状态设置为 pending_leave，等待管理员审核
     * @param req 包含 scheduleId（排班 ID）和 note（请假原因）
     */
    @PostMapping("/leave-request")
    public ResponseEntity<?> requestLeave(@RequestBody Map<String, Object> req) {
        String scheduleId = (String) req.get("scheduleId");
        String note = (String) req.get("note");

        if (note == null || note.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("请假原因不能为空");
        }

        Schedule schedule = scheduleRepository.findById(scheduleId).orElse(null);
        if (schedule == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("排班不存在");
        }

        // 允许 active 或 rejected 状态申请请假
        if (!"active".equals(schedule.getStatus()) && !"rejected".equals(schedule.getStatus())) {
            return ResponseEntity.badRequest().body("当前排班无法申请请假");
        }

        schedule.setStatus("pending_leave");
        schedule.setNote(note); // 保存请假原因
        schedule.setUpdatedAt(LocalDateTime.now());
        scheduleRepository.save(schedule);

        return ResponseEntity.ok("请假申请已提交");
    }

    /**
     * 管理员审核请假申请
     * 作用：
     *  1. 管理员对 pending_leave 状态的排班进行审核
     *  2. 审核通过，将状态改为 cancelled 并将剩余号源置 0
     *  3. 审核驳回，将状态改为 rejected，并可填写驳回原因到 note 字段
     * @param id 排班 ID
     * @param req 包含 approved（是否批准）和可选 note（驳回原因）
     */
    @PutMapping("/leave-review/{id}")
    public ResponseEntity<?> reviewLeave(
            @PathVariable String id,
            @RequestBody Map<String, Object> req
    ) {
        boolean approved = Boolean.TRUE.equals(req.get("approved"));
        String reason = (String) req.get("note"); // 驳回原因（可选）
        Schedule schedule = scheduleRepository.findById(id).orElse(null);

        if (schedule == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("排班不存在");
        }

        // 只允许审核 pending_leave 状态
        if (!"pending_leave".equals(schedule.getStatus())) {
            return ResponseEntity.badRequest().body("该排班当前状态无法审核");
        }

        if (approved) {
            schedule.setStatus("cancelled");
            schedule.setAvailableSlots(0);
        } else {
            schedule.setStatus("rejected");
            if (reason != null && !reason.trim().isEmpty()) {
                schedule.setNote(reason); // 保存驳回原因
            }
        }

        schedule.setUpdatedAt(LocalDateTime.now());
        scheduleRepository.save(schedule);

        return ResponseEntity.ok(approved ? "已批准请假" : "已驳回请假");
    }



}
