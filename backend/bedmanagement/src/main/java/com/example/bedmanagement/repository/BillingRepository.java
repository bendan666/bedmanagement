package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.Billing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillingRepository extends JpaRepository<Billing, String> {


    // 查询未支付账单
    List<Billing> findByUserIdAndStatus(String userId, String status);

    // 根据医院名称查询账单（方便收款统计）
    List<Billing> findByHospitalName(String hospitalName);

    // 可根据科室查询账单
    List<Billing> findByDepartment(String department);

}

