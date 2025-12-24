package com.example.bedmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class BedmanagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(BedmanagementApplication.class, args);
    }

}
