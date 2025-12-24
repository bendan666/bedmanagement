package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.Bed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BedRepository extends JpaRepository<Bed, String> {
    // 可以根据需要增加按楼栋、楼层、房间查询的方法
}
