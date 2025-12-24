package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.AppointmentSlot;
import com.example.bedmanagement.entity.DoctorLeave;
import com.example.bedmanagement.entity.Schedule;
import com.example.bedmanagement.repository.AppointmentSlotRepository;
import com.example.bedmanagement.repository.DoctorLeaveRepository;
import com.example.bedmanagement.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.*;
import java.util.ArrayList;
import java.util.List;

@Service
public class ScheduleService {

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private AppointmentSlotRepository appointmentSlotRepository;

    @Autowired
    private DoctorLeaveRepository doctorLeaveRepository;

    /**
     * 创建医生排班（自动生成对应号源）
     */
    public Schedule createSchedule(Schedule schedule) {
        schedule.setBookedSlots(0);
        schedule.setAvailableSlots(schedule.getMaxSlots());
        Schedule saved = scheduleRepository.save(schedule);
        generateAppointmentSlots(saved);
        return saved;
    }


    /**
     * 为某个排班生成对应号源
     */
    private void generateAppointmentSlots(Schedule schedule) {
        if (schedule.getMaxSlots() == null || schedule.getMaxSlots() <= 0) return;

        Duration total = Duration.between(schedule.getStartTime(), schedule.getEndTime());
        long minutesPerSlot = total.toMinutes() / schedule.getMaxSlots();
        LocalTime slotStart = schedule.getStartTime();

        for (int i = 0; i < schedule.getMaxSlots(); i++) {
            AppointmentSlot slot = new AppointmentSlot();
            slot.setScheduleId(schedule.getId());
            slot.setDoctorId(schedule.getDoctorId());
            slot.setDate(schedule.getDate());
            slot.setStartTime(slotStart);
            slot.setEndTime(slotStart.plusMinutes(minutesPerSlot));
            slot.setStatus("available");

            appointmentSlotRepository.save(slot);
            slotStart = slotStart.plusMinutes(minutesPerSlot);
        }
    }

    /**
     * 获取某医生未来一周的排班（排除请假）
     */
    public List<Schedule> getDoctorWeeklySchedule(String doctorId, LocalDate weekStart) {
        LocalDate weekEnd = weekStart.plusDays(6);
        List<Schedule> schedules = scheduleRepository.findByDoctorIdAndDateBetween(doctorId, weekStart, weekEnd);
        List<DoctorLeave> leaves = doctorLeaveRepository.findByDoctorIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(doctorId, weekEnd, weekStart);

        // 过滤请假期间的排班
        List<Schedule> validSchedules = new ArrayList<>();
        for (Schedule s : schedules) {
            boolean onLeave = leaves.stream().anyMatch(l ->
                    !s.getDate().isBefore(l.getStartDate()) && !s.getDate().isAfter(l.getEndDate())
            );
            if (!onLeave) validSchedules.add(s);
        }
        return validSchedules;
    }

    /**
     * 取消某排班（同时取消所有号源）
     */
    public void cancelSchedule(String scheduleId) {
        Schedule schedule = scheduleRepository.findById(scheduleId).orElse(null);
        if (schedule == null) return;

        schedule.setStatus("cancelled");
        scheduleRepository.save(schedule);

        List<AppointmentSlot> slots = appointmentSlotRepository.findByScheduleId(scheduleId);
        for (AppointmentSlot s : slots) {
            s.setStatus("cancelled");
        }
        appointmentSlotRepository.saveAll(slots);
    }
}
