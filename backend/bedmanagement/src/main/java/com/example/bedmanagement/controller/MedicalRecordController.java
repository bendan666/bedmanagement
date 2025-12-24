package com.example.bedmanagement.controller;

import com.example.bedmanagement.dto.MedicalRecordRequestDTO;
import com.example.bedmanagement.entity.Appointment;
import com.example.bedmanagement.entity.Bed;
import com.example.bedmanagement.entity.Billing;
import com.example.bedmanagement.entity.MedicalRecord;
import com.example.bedmanagement.repository.BedRepository;
import com.example.bedmanagement.repository.BillingRepository;
import com.example.bedmanagement.service.AppointmentService;
import com.example.bedmanagement.service.BillingService;
import com.example.bedmanagement.service.MedicalRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/medical-records")
public class MedicalRecordController {

    @Autowired
    private MedicalRecordService medicalRecordService;

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private BedRepository bedRepository;

    @Autowired
    private BillingRepository billingRepository;

    @PostMapping
    public Map<String, Object> createMedicalRecord(@RequestBody MedicalRecordRequestDTO dto) {
        Map<String, Object> result = new HashMap<>();
        try {
            System.out.println("✅ 接收到创建病历请求");
            medicalRecordService.createMedicalRecordAndUpdateBilling(dto);
            result.put("success", true);
            result.put("message", "✅ 病历创建成功，账单与预约状态已更新");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "❌ 创建病历失败：" + e.getMessage());
        }
        return result;
    }


    @GetMapping
    public ResponseEntity<?> getMedicalRecord(@RequestParam String billingId) {
        System.out.println("查询 billingId: " + billingId);
        MedicalRecord record = medicalRecordService.getByBillingId(billingId);
        if (record == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(record);
    }

    @PutMapping("/update")
    public ResponseEntity<?> updateMedicalRecord(@RequestBody MedicalRecord updatedRecord) {
        try {
            if (updatedRecord.getId() == null) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "缺少病历 ID"
                ));
            }

            MedicalRecord existingRecord = medicalRecordService.getById(updatedRecord.getId());
            if (existingRecord == null) {
                return ResponseEntity.status(404).body(Map.of(
                        "success", false,
                        "message", "病历不存在"
                ));
            }

            boolean wasHospitalized = existingRecord.getHospitalized() != null && existingRecord.getHospitalized();
            boolean nowHospitalized = updatedRecord.getHospitalized() != null && updatedRecord.getHospitalized();

            // 更新病历基本信息
            existingRecord.setName(updatedRecord.getName());
            existingRecord.setGender(updatedRecord.getGender());
            existingRecord.setAge(updatedRecord.getAge());
            existingRecord.setPhone(updatedRecord.getPhone());
            existingRecord.setIdentityNumber(updatedRecord.getIdentityNumber());
            existingRecord.setCurrentCondition(updatedRecord.getCurrentCondition());
            existingRecord.setAllergyHistory(updatedRecord.getAllergyHistory());
            existingRecord.setAdvice(updatedRecord.getAdvice());
            existingRecord.setMedications(updatedRecord.getMedications());
            existingRecord.setHospitalized(nowHospitalized);
            existingRecord.setAdmissionTime(updatedRecord.getAdmissionTime());
            existingRecord.setDischargeTime(updatedRecord.getDischargeTime());
            existingRecord.setBuilding(updatedRecord.getBuilding());
            existingRecord.setFloor(updatedRecord.getFloor());
            existingRecord.setRoomNumber(updatedRecord.getRoomNumber());
            existingRecord.setBedNumber(updatedRecord.getBedNumber());
            existingRecord.setBedType(updatedRecord.getBedType());
            existingRecord.setBedPartition(updatedRecord.getBedPartition());
            existingRecord.setBillingId(updatedRecord.getBillingId());

            // 保存病历
            MedicalRecord savedRecord = medicalRecordService.save(existingRecord);

            // 如果患者出院
            if (wasHospitalized && !nowHospitalized) {
                // 1. 更新床位状态
                Bed bed = bedRepository.findById(existingRecord.getBedId()).orElse(null);
                if (bed != null) {
                    bed.setStatus("空闲中");
                    bedRepository.save(bed);
                }

                // 2. 更新预约状态
                Appointment appointment = appointmentService.getByBillingId(existingRecord.getBillingId());
                if (appointment != null) {
                    appointment.setStatus("COMPLETED");
                    appointment.setUpdatedAt(LocalDateTime.now());
                    appointmentService.save(appointment);
                }

                // 3. 更新账单总费用
                Optional<Billing> billingOpt = billingRepository.findById(existingRecord.getBillingId());
                if (billingOpt.isPresent()) {
                    Billing billing = billingOpt.get();
                    BigDecimal hospitalFee = BigDecimal.ZERO;

                    if (existingRecord.getAdmissionTime() != null && existingRecord.getDischargeTime() != null) {
                        // 计算住院天数，秒数 -> 天数，精确到 3 位小数
                        Duration duration = Duration.between(
                                existingRecord.getAdmissionTime(),
                                existingRecord.getDischargeTime()
                        );
                        BigDecimal days = new BigDecimal(duration.getSeconds())
                                .divide(new BigDecimal(86400), 3, RoundingMode.UP);

                        // 每日住院费，默认 100
                        BigDecimal dailyRate = billing.getHospitalFee() != null ? billing.getHospitalFee() : new BigDecimal("100");

                        // 根据天数计算住院费
                        if (days.compareTo(new BigDecimal("0.5")) < 0) {
                            // 不满半天收半天费用
                            hospitalFee = dailyRate.multiply(new BigDecimal("0.5"));
                        } else if (days.compareTo(BigDecimal.ONE) < 0) {
                            // 半天到一天，收一天费用
                            hospitalFee = dailyRate;
                        } else {
                            // 超过一天按天数向上取整
                            hospitalFee = dailyRate.multiply(days.setScale(0, RoundingMode.CEILING));
                        }
                        billing.setHospitalFee(hospitalFee);
                    }

                    BigDecimal consultFee = billing.getConsultFee() != null ? billing.getConsultFee() : BigDecimal.ZERO;
                    BigDecimal medicineFee = billing.getMedicineFee() != null ? billing.getMedicineFee() : BigDecimal.ZERO;
                    BigDecimal miscFee = billing.getMiscFee() != null ? billing.getMiscFee() : BigDecimal.ZERO;

                    // 总费用 = 诊查费 + 药品费 + 住院费 + 杂项费
                    billing.setTotalAmount(consultFee.add(medicineFee).add(hospitalFee).add(miscFee));


                    billingRepository.save(billing);
                }


            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "✅ 病历更新成功",
                    "record", savedRecord
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", "❌ 更新病历失败：" + e.getMessage()
            ));
        }
    }


}
