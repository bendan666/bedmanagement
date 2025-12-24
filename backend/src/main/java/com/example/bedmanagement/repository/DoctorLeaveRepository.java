package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.DoctorLeave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DoctorLeaveRepository extends JpaRepository<DoctorLeave, String> {
    List<DoctorLeave> findByDoctorId(String doctorId);
    List<DoctorLeave> findByDoctorIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(String doctorId, LocalDate start, LocalDate end);
}
