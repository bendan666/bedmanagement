package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.Appointment;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, String> {
    List<Appointment> findByScheduleId(String scheduleId);
    boolean existsByPatientIdAndScheduleId(String patientId, String scheduleId);
    List<Appointment> findByPatientId(String patientId, Sort sort);

    // 同一天，同一个医生是否已被该患者预约过
    @Query("SELECT a FROM Appointment a WHERE a.patientId = :patientId AND a.doctorId = :doctorId AND DATE(a.createdAt) = :date")
    List<Appointment> findByPatientIdAndDoctorIdAndDate(String patientId, String doctorId, LocalDate date);

    // 查询患者当天所有预约
    @Query("SELECT a FROM Appointment a WHERE a.patientId = :patientId AND DATE(a.createdAt) = :date")
    List<Appointment> findByPatientIdAndDate(String patientId, LocalDate date);

    Optional<Appointment> findByBillingId(String billingId);

    List<Appointment> findByDoctorId(String doctorId);
}
