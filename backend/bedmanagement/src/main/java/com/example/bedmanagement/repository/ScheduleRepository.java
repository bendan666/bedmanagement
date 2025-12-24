package com.example.bedmanagement.repository;

import com.example.bedmanagement.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, String> {

    // ✅ 原有方法（保留）
    List<Schedule> findByDoctorId(String doctorId);
    List<Schedule> findByDoctorIdAndDateBetween(String doctorId, LocalDate start, LocalDate end);
    List<Schedule> findByDateBetween(LocalDate start, LocalDate end);

    // ✅ 新增：检测同一医生、同一天内时间段是否冲突
    @Query("""
    SELECT CASE WHEN COUNT(s) > 0 THEN TRUE ELSE FALSE END
    FROM Schedule s
    WHERE s.doctorId = :doctorId
      AND s.date = :date
      AND (
          s.startTime < :endTime AND s.endTime > :startTime
      )
""")
    boolean existsOverlappingSchedule(
            @Param("doctorId") String doctorId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    /**
     * 查询指定状态列表的排班
     * @param statuses 状态列表，例如 ["active", "pending_leave"]
     * @return 匹配的排班列表
     */
    List<Schedule> findByStatusIn(List<String> statuses);

}
