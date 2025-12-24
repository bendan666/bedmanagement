package com.example.bedmanagement.service;

import com.example.bedmanagement.entity.Billing;
import com.example.bedmanagement.repository.BillingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class BillingService {

    @Autowired
    private BillingRepository billingRepository;

    public Billing getByBillingId(String billingId) {
        return (Billing) billingRepository.findById(billingId).orElse(null);
    }


    public Billing save(Billing billing) {
        return billingRepository.save(billing);
    }
}
