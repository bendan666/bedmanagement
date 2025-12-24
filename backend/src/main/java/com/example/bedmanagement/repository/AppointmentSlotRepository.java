package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.AppointmentSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AppointmentSlotRepository extends JpaRepository<AppointmentSlot, String> {
    List<AppointmentSlot> findByDoctorIdAndDate(String doctorId, LocalDate date);
    List<AppointmentSlot> findByScheduleId(String scheduleId);
}
