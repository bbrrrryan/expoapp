package com.example.backend.service;

import com.example.backend.dto.OrderItemRequest;
import com.example.backend.dto.OrderRequest;
import com.example.backend.model.*;
import com.example.backend.repository.CustomerOrderRepository;
import com.example.backend.repository.MenuItemRepository;
import com.example.backend.repository.RestaurantTableRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final RestaurantTableRepository tableRepository;
    private final MenuItemRepository menuItemRepository;

    private static final BigDecimal TAX_RATE = new BigDecimal("0.10"); // 10% tax

    public OrderService(CustomerOrderRepository orderRepository,
                        RestaurantTableRepository tableRepository,
                        MenuItemRepository menuItemRepository) {
        this.orderRepository = orderRepository;
        this.tableRepository = tableRepository;
        this.menuItemRepository = menuItemRepository;
    }

    public List<CustomerOrder> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<CustomerOrder> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    public CustomerOrder getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
    }

    @Transactional
    public CustomerOrder createOrder(OrderRequest request) {
        RestaurantTable table = tableRepository.findById(request.getTableId())
                .orElseThrow(() -> new RuntimeException("Table not found with id: " + request.getTableId()));

        CustomerOrder order = new CustomerOrder();
        order.setTable(table);
        order.setStatus(OrderStatus.NEW);

        BigDecimal subtotal = BigDecimal.ZERO;
        List<OrderItem> items = new ArrayList<>();

        for (OrderItemRequest itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new RuntimeException("Menu item not found with id: " + itemReq.getMenuItemId()));

            if (!menuItem.isAvailable()) {
                throw new RuntimeException("Menu item '" + menuItem.getName() + "' is not currently available");
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItem(menuItem);
            orderItem.setQuantity(itemReq.getQuantity());
            orderItem.setUnitPrice(menuItem.getPrice());
            orderItem.setRemark(itemReq.getRemark());

            BigDecimal itemTotal = menuItem.getPrice().multiply(new BigDecimal(itemReq.getQuantity()));
            subtotal = subtotal.add(itemTotal);
            items.add(orderItem);
        }

        order.setOrderItems(items);
        order.setSubtotal(subtotal);

        BigDecimal tax = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        order.setTax(tax);

        BigDecimal grandTotal = subtotal.add(tax).setScale(2, RoundingMode.HALF_UP);
        order.setGrandTotal(grandTotal);

        // Save order first
        CustomerOrder savedOrder = orderRepository.save(order);

        // Mark table as occupied
        table.setStatus(TableStatus.OCCUPIED);
        tableRepository.save(table);

        return savedOrder;
    }

    @Transactional
    public CustomerOrder updateOrderStatus(Long id, OrderStatus status) {
        CustomerOrder order = getOrderById(id);
        order.setStatus(status);

        // If completed, make the table available again
        if (status == OrderStatus.COMPLETED && order.getTable() != null) {
            RestaurantTable table = order.getTable();
            table.setStatus(TableStatus.AVAILABLE);
            tableRepository.save(table);
        }

        return orderRepository.save(order);
    }
}
