package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.DoctorLeave;
import com.example.bedmanagement.repository.DoctorLeaveRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class DoctorLeaveService {

    @Autowired
    private DoctorLeaveRepository doctorLeaveRepository;

    public DoctorLeave applyLeave(DoctorLeave leave) {
        return doctorLeaveRepository.save(leave);
    }

    public List<DoctorLeave> getDoctorLeaves(String doctorId) {
        return doctorLeaveRepository.findByDoctorId(doctorId);
    }

    public List<DoctorLeave> getLeavesInRange(String doctorId, LocalDate start, LocalDate end) {
        return doctorLeaveRepository.findByDoctorIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(doctorId, start, end);
    }

    public DoctorLeave approveLeave(String id, boolean approve) {
        DoctorLeave leave = doctorLeaveRepository.findById(id).orElse(null);
        if (leave == null) return null;
        leave.setStatus(approve ? "approved" : "rejected");
        return doctorLeaveRepository.save(leave);
    }
}
