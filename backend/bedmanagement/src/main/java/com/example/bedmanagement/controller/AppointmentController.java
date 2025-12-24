package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.Appointment;
import com.example.bedmanagement.entity.Billing;
import com.example.bedmanagement.entity.Schedule;
import com.example.bedmanagement.repository.AppointmentRepository;
import com.example.bedmanagement.repository.BillingRepository;
import com.example.bedmanagement.repository.ScheduleRepository;
import com.example.bedmanagement.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private AppointmentRepository  appointmentRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private BillingRepository billingRepository;
    /**
     * 病人点击医生排班后进行预约
     */
    @PostMapping("/book")
    public Map<String, Object> bookSchedule(@RequestBody Map<String, Object> payload) {
        Map<String, Object> result = new HashMap<>();
        try {
            String scheduleId = (String) payload.get("scheduleId");
            String patientId = (String) payload.get("patientId");

            Schedule schedule = scheduleRepository.findById(scheduleId)
                    .orElseThrow(() -> new RuntimeException("排班不存在"));

            boolean alreadyBooked = appointmentRepository.existsByPatientIdAndScheduleId(patientId, scheduleId);
            if (alreadyBooked) {
                result.put("success", false);
                result.put("message", "您已预约过该时间段，请勿重复预约");
                return result;
            }

            String appointmentTimeStr = (String) payload.get("appointmentTime");
            String[] parts = appointmentTimeStr.split(" - ");
            if (parts.length != 2) throw new RuntimeException("预约时间格式错误");

            String startStr = parts[0].trim();
            String endStr = parts[1].trim();
            if (endStr.length() == 8) {
                endStr = startStr.substring(0, 10) + " " + endStr;
            }

            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            LocalDateTime startTime = LocalDateTime.parse(startStr, dtf);
            LocalDateTime endTime = LocalDateTime.parse(endStr, dtf);

            String doctorId = (String) payload.get("doctorId");
            LocalDate appointmentDate = startTime.toLocalDate();

            List<Appointment> sameDoctorAppointments =
                    appointmentRepository.findByPatientIdAndDoctorIdAndDate(patientId, doctorId, appointmentDate);

            if (!sameDoctorAppointments.isEmpty()) {
                result.put("success", false);
                result.put("message", "您当天已预约该医生，请勿重复预约");
                return result;
            }

            // ✅ 修改后的冲突检查：忽略 CANCELED 和 COMPLETED 的预约
            List<Appointment> patientAppointments = appointmentRepository.findByPatientIdAndDate(patientId, appointmentDate);
            boolean hasConflict = patientAppointments.stream().anyMatch(a -> {
                try {
                    // 如果状态是 CANCELED 或 COMPLETED，不算冲突
                    if ("CANCELLED".equals(a.getStatus()) || "COMPLETED".equals(a.getStatus())) {
                        return false;
                    }
                    String[] at = a.getAppointmentTime().split(" - ");
                    String existingStartStr = at[0].trim();
                    String existingEndStr = at[1].trim();
                    if (existingEndStr.length() == 8) {
                        existingEndStr = existingStartStr.substring(0, 10) + " " + existingEndStr;
                    }
                    LocalDateTime existingStart = LocalDateTime.parse(existingStartStr, dtf);
                    LocalDateTime existingEnd = LocalDateTime.parse(existingEndStr, dtf);
                    return startTime.isBefore(existingEnd) && endTime.isAfter(existingStart);
                } catch (Exception e) {
                    return false;
                }
            });

            if (hasConflict) {
                result.put("success", false);
                result.put("message", "该时间段与您已有的预约冲突，请选择其他时段");
                return result;
            }

            if (schedule.getAvailableSlots() <= 0) {
                result.put("success", false);
                result.put("message", "该时间段已无可预约号源");
                return result;
            }

            // 后续账单、预约创建、号源更新逻辑保持不变
            Double consultFee = 0.0;
            Object feeObj = payload.get("consultFee");
            if (feeObj instanceof Number) {
                consultFee = ((Number) feeObj).doubleValue();
            } else if (feeObj != null) {
                consultFee = Double.parseDouble(feeObj.toString());
            }

            Billing billing = new Billing();
            billing.setUserId(patientId);
            billing.setName((String) payload.get("patientName"));
            billing.setConsultFee(BigDecimal.valueOf(consultFee));
            billing.setMedicineFee(BigDecimal.ZERO);
            billing.setHospitalFee(BigDecimal.ZERO);
            billing.setMiscFee(BigDecimal.ZERO);
            billing.setTotalAmount(BigDecimal.valueOf(consultFee));
            billing.setHasHospitalized(false);
            billing.setCreatedAt(LocalDateTime.now());
            billing.setPaidAt(null);
            billing.setStatus("UNPAID");
            billing.setScheduleId(scheduleId);
            billing.setRemark((String) payload.getOrDefault("remark", ""));
            billing.setDepartment((String) payload.get("department"));
            billing.setHospitalName((String) payload.get("hospital"));
            billing.setRefundAmount(BigDecimal.ZERO);
            billing.setPaymentCardId(null);

            billingRepository.save(billing);

            Appointment appointment = new Appointment();
            appointment.setId(UUID.randomUUID().toString());
            appointment.setPatientId(patientId);
            appointment.setPatientName((String) payload.get("patientName"));
            Object ageObj = payload.get("patientAge");
            Integer patientAge = null;
            if (ageObj != null) {
                patientAge = Integer.parseInt(ageObj.toString());
            }
            appointment.setPatientAge(patientAge);

            appointment.setGender((String) payload.get("patientGender"));
            appointment.setPatientPhone((String) payload.get("patientPhone"));
            appointment.setDoctorId(doctorId);
            appointment.setDoctorName((String) payload.get("doctorName"));
            appointment.setScheduleId(scheduleId);
            appointment.setHospital((String) payload.get("hospital"));
            appointment.setDepartment((String) payload.get("department"));
            appointment.setAppointmentTime(appointmentTimeStr);
            appointment.setPriority((Integer) payload.getOrDefault("priority", 0));
            appointment.setPaymentStatus((String) payload.getOrDefault("paymentStatus", "unpaid"));
            appointment.setStatus((String) payload.getOrDefault("status", "scheduled"));
            appointment.setConsultationRoom((String) payload.getOrDefault("consultationRoom", "门诊楼一层 综合诊室A01"));
            appointment.setCreatedAt(LocalDateTime.now());
            appointment.setUpdatedAt(LocalDateTime.now());
            appointment.setConsultFee(consultFee);
            appointment.setBillingId(billing.getId());

            appointmentRepository.save(appointment);

            schedule.setBookedSlots(schedule.getBookedSlots() + 1);
            schedule.setAvailableSlots(schedule.getMaxSlots() - schedule.getBookedSlots());
            scheduleRepository.save(schedule);

            result.put("billing", billing);
            result.put("success", true);
            result.put("message", "预约成功");
            result.put("data", appointment);

        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "服务器异常：" + e.getMessage());
        }
        return result;
    }





    @GetMapping("/user/{userId}")
    public List<Appointment> getAppointmentsByUser(@PathVariable String userId) {
        return appointmentRepository.findByPatientId(
                userId,
                Sort.by(Sort.Direction.DESC, "createdAt") // 按 createdAt 从晚到早排序
        );
    }

    @PostMapping("/cancel/{appointmentId}")
    public ResponseEntity<?> cancelAppointment(@PathVariable String appointmentId) {
        // 查找预约
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("预约不存在"));

        // 解析时间段开始时间
        String appointmentTime = appointment.getAppointmentTime(); // 格式: 2025-10-31 13:00:00 - 18:00:00
        String startTimeStr = appointmentTime.split(" - ")[0];
        LocalDateTime startTime = LocalDateTime.parse(startTimeStr, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        LocalDateTime now = LocalDateTime.now();
        Duration diff = Duration.between(now, startTime);
        long hours = diff.toHours();

        // 更新预约状态
        appointment.setStatus("CANCELLED");
        appointment.setUpdatedAt(LocalDateTime.now());
        appointmentRepository.save(appointment);

        // 更新排班号源
        Schedule schedule = scheduleRepository.findById(appointment.getScheduleId())
                .orElseThrow(() -> new RuntimeException("排班不存在"));
        int booked = schedule.getBookedSlots() == null ? 0 : schedule.getBookedSlots();
        if (booked > 0) booked--;
        System.out.printf("Before cancel: booked=%d, available=%d, max=%d%n",
                schedule.getBookedSlots(), schedule.getAvailableSlots(), schedule.getMaxSlots());
        schedule.setBookedSlots(booked);
        schedule.setAvailableSlots(schedule.getMaxSlots() - booked);
        scheduleRepository.save(schedule);
        System.out.printf("After cancel: booked=%d, available=%d%n",
                schedule.getBookedSlots(), schedule.getAvailableSlots());



        // 修改账单中的诊查费和总金额
        if (appointment.getBillingId() != null) {
            Optional<Billing> optionalBilling = billingRepository.findById(appointment.getBillingId());
            if (optionalBilling.isPresent()) {
                Billing billing = optionalBilling.get();

                // 根据取消时间调整诊查费比例
                BigDecimal consultFeeRate;
                if (hours >= 12) {
                    consultFeeRate = BigDecimal.ZERO;
                } else if (hours >= 6) {
                    consultFeeRate = BigDecimal.valueOf(0.5);
                } else {
                    consultFeeRate = BigDecimal.ONE;
                }

                BigDecimal originalConsultFee = billing.getConsultFee() != null ? billing.getConsultFee() : BigDecimal.ZERO;
                BigDecimal newConsultFee = originalConsultFee.multiply(consultFeeRate);
                billing.setConsultFee(newConsultFee);

                // 重新计算总金额
                BigDecimal medicineFee = billing.getMedicineFee() != null ? billing.getMedicineFee() : BigDecimal.ZERO;
                BigDecimal hospitalFee = billing.getHospitalFee() != null ? billing.getHospitalFee() : BigDecimal.ZERO;
                BigDecimal miscFee = billing.getMiscFee() != null ? billing.getMiscFee() : BigDecimal.ZERO;

                BigDecimal totalAmount = newConsultFee.add(medicineFee).add(hospitalFee).add(miscFee);
                billing.setTotalAmount(totalAmount);

                billingRepository.save(billing);
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("message", "取消成功");
        response.put("status", "CANCELLED");

        return ResponseEntity.ok(response);
    }



    @GetMapping("/getappointment")
    public List<Appointment> getAppointmentsBySchedule(@RequestParam String scheduleId) {
        return appointmentRepository.findByScheduleId(scheduleId);
    }
    @GetMapping("/byDoctor")
    public ResponseEntity<List<Appointment>> getAppointmentsByDoctor(
            @RequestParam String doctorId
    ) {
        try {
            List<Appointment> appointments = appointmentRepository.findByDoctorId(doctorId);
            return ResponseEntity.ok(appointments);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        try {
            List<Appointment> appointments = appointmentService.getAllAppointments();
            return ResponseEntity.ok(appointments);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
