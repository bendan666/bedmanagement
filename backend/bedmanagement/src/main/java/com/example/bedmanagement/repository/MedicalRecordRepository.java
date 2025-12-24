package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.MedicalRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, String> {
    MedicalRecord findByBillingId(String billingId);
}
