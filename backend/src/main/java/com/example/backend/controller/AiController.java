package com.example.backend.controller;

import com.example.backend.service.GeminiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final GeminiService geminiService;

    public AiController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping("/sales-insights")
    public ResponseEntity<Map<String, String>> getSalesInsights() {
        try {
            String insights = geminiService.getSalesInsights();
            return ResponseEntity.ok(Map.of("insights", insights));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}
