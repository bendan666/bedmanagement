package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.ProfileReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProfileReviewRepository extends JpaRepository<ProfileReview, Long> {

    // 查询指定状态的修改申请
    List<ProfileReview> findByStatus(String status);
    Optional<ProfileReview> findByOriginalUsername(String originalUsername);
}
