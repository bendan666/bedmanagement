package com.example.bedmanagement.controller;

import com.example.bedmanagement.entity.PaymentCard;
import com.example.bedmanagement.service.PaymentCardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
public class PaymentCardController {

    @Autowired
    private PaymentCardService paymentCardService;

    /** 查询支付卡 */
    @GetMapping("/get")
    public ResponseEntity<Map<String,Object>> getPaymentCard(@RequestParam String userId) {
        PaymentCard card = paymentCardService.getByUserId(userId);
        Map<String,Object> resp = new HashMap<>();
        if (card != null) {
            resp.put("success", true);
            resp.put("data", card);
        } else {
            resp.put("success", false);
            resp.put("message", "支付卡未找到");
        }
        return ResponseEntity.ok(resp);
    }

    /** 创建支付卡 */
    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createPaymentCard(@RequestBody Map<String, Object> body) {
        String userId = (String) body.get("userId");

        // 获取 isEmployee 参数
        boolean isEmployee = false;
        Object empObj = body.get("isEmployee");
        if (empObj instanceof Boolean) {
            isEmployee = (Boolean) empObj;
        } else if (empObj instanceof String) {
            isEmployee = Boolean.parseBoolean((String) empObj);
        }

        Map<String, Object> resp = new HashMap<>();
        try {
            PaymentCard card = paymentCardService.createCard(userId, isEmployee);
            resp.put("success", true);
            resp.put("data", card);
        } catch (Exception e) {
            e.printStackTrace();
            resp.put("success", false);
            resp.put("message", "创建支付卡异常: " + e.getMessage());
        }
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/recharge")
    public Map<String, Object> recharge(@RequestBody Map<String, Object> body) {
        String cardNumber = (String) body.get("cardNumber");
        String pin = (String) body.get("pin");
        double amount = Double.parseDouble(body.get("amount").toString());

        PaymentCard updated = paymentCardService.rechargeFromBankCard(cardNumber, pin, amount);

        return Map.of(
                "success", true,
                "message", "充值成功",
                "data", updated
        );
    }

    // ✅ 购买医保
    @PostMapping("/purchaseInsurance")
    public Map<String, Object> purchaseInsurance(@RequestBody Map<String, Object> payload) {
        Map<String, Object> result = new HashMap<>();
        try {
            String userId = (String) payload.get("userId");
            double amount = Double.parseDouble(payload.get("amount").toString());

            PaymentCard updatedCard = paymentCardService.purchaseInsurance(userId, amount);

            result.put("success", true);
            result.put("data", updatedCard);
            result.put("message", "医保购买成功，有效期至：" + updatedCard.getInsuranceExpiryDate());
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", e.getMessage());
        }
        return result;
    }
}
