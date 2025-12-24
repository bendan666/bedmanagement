package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HospitalRepository extends JpaRepository<Hospital, String> {
    Optional<Hospital> findByHospitalNameAndDepartment(String hospitalName, String department);
}
