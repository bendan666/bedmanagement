package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.Bed;
import com.example.bedmanagement.repository.BedRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class BedController {

    @Autowired
    private BedRepository bedRepository;

    // 获取所有床位
    @GetMapping("/beds")
    public List<Bed> getAllBeds() {
        return bedRepository.findAll();
    }

    // 可选：按楼栋、楼层、房间过滤
    @GetMapping("/beds/filter")
    public List<Bed> getBedsByFilter(
            @RequestParam(required = false) String building,
            @RequestParam(required = false) String floor,
            @RequestParam(required = false) String roomNumber
    ) {
        List<Bed> beds = bedRepository.findAll();
        if (building != null) {
            beds = beds.stream().filter(b -> building.equals(b.getBuilding())).toList();
        }
        if (floor != null) {
            beds = beds.stream().filter(b -> floor.equals(b.getFloor())).toList();
        }
        if (roomNumber != null) {
            beds = beds.stream().filter(b -> roomNumber.equals(b.getRoomNumber())).toList();
        }
        return beds;
    }

    @PutMapping("/beds/{id}/status")
    public ResponseEntity<?> updateBedStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {

        Optional<Bed> optionalBed = bedRepository.findById(id);
        if (optionalBed.isEmpty()) {
            return ResponseEntity.status(404).body("床位不存在");
        }
        Bed bed = optionalBed.get();
        String newStatus = payload.get("status");
        bed.setStatus(newStatus);
        bedRepository.save(bed);

        return ResponseEntity.ok(Map.of(
                "message", "床位状态更新成功",
                "status", newStatus
        ));
    }

}
