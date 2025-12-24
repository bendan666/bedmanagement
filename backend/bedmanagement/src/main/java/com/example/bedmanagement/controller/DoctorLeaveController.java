package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.DoctorLeave;
import com.example.bedmanagement.service.DoctorLeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/leave")
public class DoctorLeaveController {

    @Autowired
    private DoctorLeaveService doctorLeaveService;

    @PostMapping("/apply")
    public DoctorLeave applyLeave(@RequestBody DoctorLeave leave) {
        return doctorLeaveService.applyLeave(leave);
    }

    @GetMapping("/doctor/{doctorId}")
    public List<DoctorLeave> getDoctorLeaves(@PathVariable String doctorId) {
        return doctorLeaveService.getDoctorLeaves(doctorId);
    }

    @PostMapping("/{id}/approve")
    public DoctorLeave approveLeave(@PathVariable String id,
                                    @RequestParam boolean approve) {
        return doctorLeaveService.approveLeave(id, approve);
    }
}
