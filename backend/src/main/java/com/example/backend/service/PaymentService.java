package com.example.backend.service;

import com.example.backend.dto.PaymentRequest;
import com.example.backend.model.CustomerOrder;
import com.example.backend.model.OrderStatus;
import com.example.backend.model.Payment;
import com.example.backend.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderService orderService;

    public PaymentService(PaymentRepository paymentRepository, OrderService orderService) {
        this.paymentRepository = paymentRepository;
        this.orderService = orderService;
    }

    @Transactional
    public Payment processPayment(PaymentRequest request) {
        CustomerOrder order = orderService.getOrderById(request.getOrderId());

        if (order.getStatus() == OrderStatus.COMPLETED) {
            throw new RuntimeException("Order is already completed and paid");
        }

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(request.getPaymentMethod());

        Payment savedPayment = paymentRepository.save(payment);

        // Mark the order as completed
        orderService.updateOrderStatus(order.getId(), OrderStatus.COMPLETED);

        return savedPayment;
    }
}
