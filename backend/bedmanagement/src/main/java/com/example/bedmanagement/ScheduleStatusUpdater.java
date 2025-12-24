package com.example.bedmanagement;

import com.example.bedmanagement.entity.Schedule;
import com.example.bedmanagement.repository.ScheduleRepository;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * 定时任务组件：用于自动更新排班状态
 * 目的：当排班的结束时间已经过去时，将状态修改为不可预约（例如 "ended"），
 *       保证用户无法再预约该排班。
 */
@Component
@EnableScheduling
public class ScheduleStatusUpdater {

    private final ScheduleRepository scheduleRepository;

    public ScheduleStatusUpdater(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    /**
     * 每分钟检查一次排班状态
     * cron 表达式说明：秒 分 时 日 月 周
     * "0 * * * * *" => 每分钟的第 0 秒执行一次
     */
    @Scheduled(cron = "0 * * * * *")
    @Transactional
    public void updateExpiredSchedules() {
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        // 查询当前仍为可预约状态的排班（例如 "active" 或 "pending_leave"）
        List<Schedule> activeSchedules = scheduleRepository.findByStatusIn(List.of("active", "pending_leave"));

        for (Schedule schedule : activeSchedules) {
            // 如果排班日期在今天之前，或者今天结束时间已过
            if (schedule.getDate().isBefore(today) ||
                    (schedule.getDate().isEqual(today) && now.isAfter(schedule.getEndTime()))) {
                // 修改状态为不可预约，例如 "ended"
                schedule.setStatus("ended");
                schedule.setAvailableSlots(0);
                scheduleRepository.save(schedule);
            }
        }
    }
}
