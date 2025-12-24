package com.example.bedmanagement.service;

import com.example.bedmanagement.dto.MedicalRecordRequestDTO;
import com.example.bedmanagement.entity.Appointment;
import com.example.bedmanagement.entity.Bed;
import com.example.bedmanagement.entity.Billing;
import com.example.bedmanagement.entity.MedicalRecord;
import com.example.bedmanagement.repository.AppointmentRepository;
import com.example.bedmanagement.repository.BedRepository;
import com.example.bedmanagement.repository.BillingRepository;
import com.example.bedmanagement.repository.MedicalRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
public class MedicalRecordService {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Autowired
    private BillingRepository billingRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;
    @Autowired
    private BedRepository bedRepository;

    public void createMedicalRecordAndUpdateBilling(MedicalRecordRequestDTO dto) {
        System.out.println("✅ 进入 createMedicalRecordAndUpdateBilling 方法");

        // ✅ 1. 创建病历对象
        MedicalRecord record = new MedicalRecord();
        record.setUserId(dto.getUserId());
        record.setName(dto.getName());
        record.setGender(dto.getGender());
        record.setPhone(dto.getPhone());
        record.setAge(dto.getAge());
        record.setIdentityNumber(dto.getIdentityNumber());
        record.setDoctorId(dto.getDoctorId());
        record.setCurrentCondition(dto.getCurrentCondition());
        record.setAllergyHistory(dto.getAllergyHistory());
        record.setAdvice(dto.getAdvice());
        record.setMedications(dto.getMedications());
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());



        // ✅ 记录账单ID
        record.setBillingId(dto.getBillingId());

        boolean hospitalized = false;
        Map<String, Object> bedInfo = dto.getBedInfo();

        if (bedInfo != null && bedInfo.get("hospitalized") != null) {
            Object hospObj = bedInfo.get("hospitalized");
            if (hospObj instanceof Boolean) {
                hospitalized = (Boolean) hospObj;
            } else {
                hospitalized = Boolean.parseBoolean(hospObj.toString());
            }
        }
        record.setHospitalized(hospitalized);
        System.out.println("✅ 执行createMedicalRecordAndUpdateBilling 方法");

        BigDecimal hospitalFee = BigDecimal.ZERO;
        String bedId = null;

        if (bedInfo != null && !bedInfo.isEmpty()) {
            // ✅ 直接使用当前时间作为入院时间
            LocalDateTime now = LocalDateTime.now();
            record.setAdmissionTime(now);
            record.setBuilding((String) bedInfo.get("building"));
            record.setFloor((String) bedInfo.get("floor"));
            record.setRoomNumber((String) bedInfo.get("roomNumber"));
            record.setBedNumber((String) bedInfo.get("bedNumber"));
            record.setBedType((String) bedInfo.get("bedType"));
            record.setBedPartition((String) bedInfo.get("bedPartition"));

            bedId = String.valueOf(bedInfo.get("bedId"));
            record.setBedId(bedId);

            // ✅ 价格写到 hospitalFee
            if (bedInfo.get("price") != null) {
                try {
                    hospitalFee = new BigDecimal(bedInfo.get("price").toString());
                } catch (Exception ignored) {}
            }
        }

        // ✅ 保存病历
        medicalRecordRepository.save(record);

        // ✅ 更新床位状态为“已占用”
        if (hospitalized && bedId != null) {
            Optional<Bed> bedOpt = bedRepository.findById(bedId);
            if (bedOpt.isPresent()) {
                Bed bed = bedOpt.get();
                bed.setStatus("占用中");
                System.out.println("s" + bed.getStatus());
                bedRepository.save(bed);
            }
        }

        // ✅ 更新账单
        if (dto.getBillingId() != null) {
            Billing billing = billingRepository.findById(dto.getBillingId())
                    .orElseThrow(() -> new RuntimeException("未找到对应账单"));

            BigDecimal medicineFee = new BigDecimal(dto.getTotalPrice() != null ? dto.getTotalPrice() : "0");

            billing.setHospitalFee(hospitalFee);
            billing.setMedicineFee(medicineFee);
            billing.setHasHospitalized(hospitalized);
            BigDecimal consultFee = billing.getConsultFee() != null ? billing.getConsultFee() : BigDecimal.ZERO;
            BigDecimal miscFee = billing.getMiscFee() != null ? billing.getMiscFee() : BigDecimal.ZERO;

            BigDecimal totalAmount = consultFee.add(hospitalFee).add(miscFee).add(medicineFee);
            billing.setTotalAmount(totalAmount);

            billingRepository.save(billing);
        }

        System.out.println("here"+dto.getAppointmentId());
        // ✅ 更新预约状态
        if (dto.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
                    .orElseThrow(() -> new RuntimeException("未找到对应预约记录"));
            appointment.setUpdatedAt(LocalDateTime.now());
            appointment.setStatus(hospitalized ? "HOSPITALIZED" : "COMPLETED");
            appointmentRepository.save(appointment);
        }
    }


    public MedicalRecord getByBillingId(String billingId) {
        if (billingId == null || billingId.isEmpty()) return null;
        return medicalRecordRepository.findByBillingId(billingId);
    }

    public MedicalRecord save(MedicalRecord record) {
        return medicalRecordRepository.save(record);
    }

    public MedicalRecord getById(String id) {
        return medicalRecordRepository.findById(id).orElse(null);
    }
}
