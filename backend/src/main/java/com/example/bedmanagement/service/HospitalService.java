package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.Hospital;
import com.example.bedmanagement.repository.HospitalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HospitalService {

    @Autowired
    private HospitalRepository hospitalRepository;

    public List<Hospital> getAllHospitals() {
        return hospitalRepository.findAll();
    }

    public Hospital save(Hospital hospital) {
        return hospitalRepository.save(hospital);
    }

    public Hospital getByHospitalAndDepartment(String hospitalName, String department) {
        if (hospitalName == null || department == null) return null;
        return hospitalRepository.findByHospitalNameAndDepartment(hospitalName, department)
                .orElse(null);
    }
}
