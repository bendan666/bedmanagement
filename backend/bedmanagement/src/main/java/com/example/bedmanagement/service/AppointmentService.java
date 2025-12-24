package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.Appointment;
import com.example.bedmanagement.entity.Schedule;
import com.example.bedmanagement.repository.AppointmentRepository;
import com.example.bedmanagement.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    /**
     * 创建预约，自动分配一个半小时号源
     */
    public Appointment bookAppointment(Appointment appointmentRequest) throws Exception {
        Schedule schedule = scheduleRepository.findById(appointmentRequest.getScheduleId())
                .orElseThrow(() -> new Exception("未找到对应排班信息"));

        LocalDate date = schedule.getDate();
        LocalTime startTime = schedule.getStartTime();
        LocalTime endTime = schedule.getEndTime();
        int totalSlots = schedule.getAvailableSlots();

        List<Appointment> bookedList = appointmentRepository.findByScheduleId(schedule.getId());


        appointmentRequest.setStatus("未就诊");

        return appointmentRepository.save(appointmentRequest);
    }
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll(); // JPA 查询全部
    }

    public Appointment getByBillingId(String billingId) {
        return appointmentRepository.findByBillingId(billingId).orElse(null);
    }

    public Appointment save(Appointment appointment) {
        if (appointment != null) {
            appointment.setUpdatedAt(LocalDateTime.now());
            return appointmentRepository.save(appointment);
        }
        return null;
    }
}
