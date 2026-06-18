package com.example.backend.service;

import com.example.backend.model.CustomerOrder;
import com.example.backend.model.OrderItem;
import com.example.backend.model.OrderStatus;
import com.example.backend.repository.CustomerOrderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class GeminiService {

    private final CustomerOrderRepository orderRepository;
    private final RestTemplate restTemplate;

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String geminiModel;

    public GeminiService(CustomerOrderRepository orderRepository) {
        this.orderRepository = orderRepository;
        this.restTemplate = new RestTemplate();
    }

    public String getSalesInsights() {
        // 1. Gather real sales data from database
        List<CustomerOrder> completedOrders = orderRepository.findByStatus(OrderStatus.COMPLETED);
        Map<String, Integer> salesSummary = new HashMap<>();

        for (CustomerOrder order : completedOrders) {
            for (OrderItem item : order.getOrderItems()) {
                String itemName = item.getMenuItem().getName();
                salesSummary.put(itemName, salesSummary.getOrDefault(itemName, 0) + item.getQuantity());
            }
        }

        // If no sales recorded yet, provide a base simulation based on seeded items
        if (salesSummary.isEmpty()) {
            salesSummary.put("Nasi Lemak", 24);
            salesSummary.put("Fried Rice", 15);
            salesSummary.put("Teh Tarik", 38);
            salesSummary.put("Chicken Chop", 8);
            salesSummary.put("Coffee", 12);
        }

        String salesDataString = salesSummary.entrySet().stream()
                .map(entry -> entry.getKey() + ": " + entry.getValue() + " units")
                .collect(Collectors.joining("\n"));

        String prompt = "You are an AI Business Analyst for a restaurant. Analyze the following sales data:\n" +
                salesDataString + "\n\n" +
                "Generate a professional, structured report in plain text with the following sections:\n" +
                "1. Best-Selling Items\n" +
                "2. Slow-Moving Items\n" +
                "3. Promotion Recommendations\n" +
                "4. Expected Peak Periods\n" +
                "5. Staffing Recommendations\n\n" +
                "Keep recommendations highly practical, concise, and specific to these items.";

        // 2. Call Gemini API if API key is present
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equals("YOUR_GEMINI_API_KEY")) {
            return getFallbackInsights(salesSummary);
        }

        // Generate fallback list of model candidates to try sequentially (avoids deprecation and region 404 errors)
        List<String> modelCandidates = new java.util.ArrayList<>();
        if (geminiModel != null && !geminiModel.trim().isEmpty()) {
            modelCandidates.add(geminiModel.trim());
        }
        modelCandidates.addAll(List.of(
            "gemini-2.5-flash",
            "gemini-2.5-pro",
            "gemini-1.5-flash-latest",
            "gemini-1.5-pro",
            "gemini-pro"
        ));
        modelCandidates = modelCandidates.stream().distinct().collect(Collectors.toList());

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Construct Gemini request payload format:
            // { "contents": [ { "parts": [ { "text": "..." } ] } ] }
            Map<String, Object> textPart = new HashMap<>();
            textPart.put("text", prompt);

            Map<String, Object> contentObj = new HashMap<>();
            contentObj.put("parts", List.of(textPart));

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", List.of(contentObj));

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            Exception lastException = null;
            for (String modelName : modelCandidates) {
                try {
                    String geminiUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + modelName + ":generateContent?key=" + apiKey;
                    ResponseEntity<Map> response = restTemplate.postForEntity(
                            geminiUrl,
                            entity,
                            Map.class
                    );

                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
                        if (candidates != null && !candidates.isEmpty()) {
                            Map<String, Object> candidate = candidates.get(0);
                            Map<String, Object> content = (Map<String, Object>) candidate.get("content");
                            if (content != null) {
                                List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                                if (parts != null && !parts.isEmpty()) {
                                    Map<String, Object> part = parts.get(0);
                                    String text = (String) part.get("text");
                                    if (text != null) {
                                        return text; // Success!
                                    }
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    System.err.println("Gemini model request failed for " + modelName + ": " + e.getMessage());
                    lastException = e;
                }
            }

            String errorMsg = "All Gemini model candidates failed.";
            if (lastException != null) {
                errorMsg += " Last error: " + lastException.getMessage();
            }
            return "Error calling Gemini API: " + errorMsg + "\n\n" + getFallbackInsights(salesSummary);
        } catch (Exception e) {
            return "Error calling Gemini API: " + e.getMessage() + "\n\n" + getFallbackInsights(salesSummary);
        }
    }

    private String getFallbackInsights(Map<String, Integer> salesSummary) {
        StringBuilder sb = new StringBuilder();
        sb.append("### [LOCAL REPORT] (Gemini API key not configured or failed)\n\n");
        sb.append("Sales analysis based on: ").append(salesSummary.toString()).append("\n\n");
        sb.append("1. **Best-Selling Items**:\n");
        
        salesSummary.entrySet().stream()
                .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
                .limit(2)
                .forEach(e -> sb.append("   - ").append(e.getKey()).append(" (").append(e.getValue()).append(" sold)\n"));
        
        sb.append("\n2. **Slow-Moving Items**:\n");
        salesSummary.entrySet().stream()
                .sorted(Map.Entry.comparingByValue())
                .limit(2)
                .forEach(e -> sb.append("   - ").append(e.getKey()).append(" (").append(e.getValue()).append(" sold)\n"));

        sb.append("\n3. **Promotion Recommendations**:\n");
        sb.append("   - Bundle slower items with best sellers (e.g., offer a discount combo package).\n");
        sb.append("   - Introduce happy hour specials during historical off-peak times.\n");

        sb.append("\n4. **Expected Peak Periods**:\n");
        sb.append("   - Dinner rushes (6 PM - 9 PM) showing heavy food order volume.\n");
        sb.append("   - Afternoon coffee hours showing spike in beverages.\n");

        sb.append("\n5. **Staffing Recommendations**:\n");
        sb.append("   - Increase service staff during peak hours.\n");
        sb.append("   - Maintain single chef coverage during dessert/off-peak afternoon hours.\n");

        return sb.toString();
    }
}
