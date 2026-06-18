package com.example.backend.config;

import com.example.backend.model.*;
import com.example.backend.repository.MenuItemRepository;
import com.example.backend.repository.RestaurantTableRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RestaurantTableRepository tableRepository;
    private final MenuItemRepository menuItemRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           RestaurantTableRepository tableRepository,
                           MenuItemRepository menuItemRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.tableRepository = tableRepository;
        this.menuItemRepository = menuItemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        seedUsers();
        seedTables();
        seedMenuItems();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .name("POS Admin")
                    .email("admin@smartpos.com")
                    .password(passwordEncoder.encode("adminpassword"))
                    .role(Role.ADMIN)
                    .build();

            User staff = User.builder()
                    .name("Waiter Staff")
                    .email("staff@smartpos.com")
                    .password(passwordEncoder.encode("staffpassword"))
                    .role(Role.STAFF)
                    .build();

            User kitchen = User.builder()
                    .name("Kitchen Chef")
                    .email("kitchen@smartpos.com")
                    .password(passwordEncoder.encode("kitchenpassword"))
                    .role(Role.KITCHEN)
                    .build();

            userRepository.saveAll(List.of(admin, staff, kitchen));
            System.out.println("Seeded admin, staff, and kitchen user accounts.");
        }
    }

    private void seedTables() {
        if (tableRepository.count() == 0) {
            for (int i = 1; i <= 10; i++) {
                RestaurantTable table = RestaurantTable.builder()
                        .tableNumber("Table " + i)
                        .status(TableStatus.AVAILABLE)
                        .build();
                tableRepository.save(table);
            }
            System.out.println("Seeded 10 tables.");
        }
    }

    private void seedMenuItems() {
        if (menuItemRepository.count() == 0) {
            // Food
            MenuItem item1 = MenuItem.builder()
                    .name("Nasi Lemak")
                    .description("Fragrant coconut rice served with crispy anchovies, spicy sambal, cucumber slices, and boiled egg.")
                    .price(new BigDecimal("12.50"))
                    .category(MenuCategory.FOOD)
                    .available(true)
                    .build();

            MenuItem item2 = MenuItem.builder()
                    .name("Fried Rice")
                    .description("Wok-tossed jasmine rice with mixed vegetables, farm fresh eggs, and choice spices.")
                    .price(new BigDecimal("10.00"))
                    .category(MenuCategory.FOOD)
                    .available(true)
                    .build();

            MenuItem item3 = MenuItem.builder()
                    .name("Chicken Chop")
                    .description("Pan-seared chicken thigh served with crispy golden fries, coleslaw, and rich black pepper sauce.")
                    .price(new BigDecimal("18.50"))
                    .category(MenuCategory.FOOD)
                    .available(true)
                    .build();

            MenuItem item4 = MenuItem.builder()
                    .name("Burger")
                    .description("Flame-grilled beef patty, cheddar cheese, caramelized onions, crisp lettuce in a buttered brioche bun.")
                    .price(new BigDecimal("15.00"))
                    .category(MenuCategory.FOOD)
                    .available(true)
                    .build();

            MenuItem item5 = MenuItem.builder()
                    .name("Spaghetti Carbonara")
                    .description("Al dente spaghetti tossed in a rich, creamy egg and parmesan sauce with smoked chicken bacon.")
                    .price(new BigDecimal("16.00"))
                    .category(MenuCategory.FOOD)
                    .available(true)
                    .build();

            MenuItem item6 = MenuItem.builder()
                    .name("Chicken Tikka")
                    .description("Tender chicken breast chunks marinated in spicy yogurt and slow-roasted to charred perfection.")
                    .price(new BigDecimal("19.50"))
                    .category(MenuCategory.FOOD)
                    .available(true)
                    .build();

            // Beverages
            MenuItem item7 = MenuItem.builder()
                    .name("Teh Tarik")
                    .description("Classic Malaysian pulled tea sweetened with condensed milk, hot and frothy.")
                    .price(new BigDecimal("3.50"))
                    .category(MenuCategory.BEVERAGE)
                    .available(true)
                    .build();

            MenuItem item8 = MenuItem.builder()
                    .name("Iced Lemon Tea")
                    .description("Refreshing brewed black tea infused with fresh citrusy lemon juice served chilled on ice.")
                    .price(new BigDecimal("4.50"))
                    .category(MenuCategory.BEVERAGE)
                    .available(true)
                    .build();

            MenuItem item9 = MenuItem.builder()
                    .name("Coffee")
                    .description("Rich shot of espresso extracted from dark roast Arabica coffee beans.")
                    .price(new BigDecimal("6.00"))
                    .category(MenuCategory.BEVERAGE)
                    .available(true)
                    .build();

            MenuItem item10 = MenuItem.builder()
                    .name("Green Tea")
                    .description("Steamed high-grade organic Japanese green tea leaves served hot in a clay pot.")
                    .price(new BigDecimal("4.00"))
                    .category(MenuCategory.BEVERAGE)
                    .available(true)
                    .build();

            MenuItem item11 = MenuItem.builder()
                    .name("Mango Smoothie")
                    .description("Smooth blend of fresh sweet mango fruit flesh, organic milk, honey, and ice.")
                    .price(new BigDecimal("8.50"))
                    .category(MenuCategory.BEVERAGE)
                    .available(true)
                    .build();

            // Desserts
            MenuItem item12 = MenuItem.builder()
                    .name("Ice Cream")
                    .description("Trio of vanilla, double chocolate, and strawberry scoops topped with chocolate fudge.")
                    .price(new BigDecimal("5.50"))
                    .category(MenuCategory.DESSERT)
                    .available(true)
                    .build();

            MenuItem item13 = MenuItem.builder()
                    .name("Brownie")
                    .description("Fudgy, dense double chocolate brownie served warm with a scoop of premium vanilla ice cream.")
                    .price(new BigDecimal("7.50"))
                    .category(MenuCategory.DESSERT)
                    .available(true)
                    .build();

            MenuItem item14 = MenuItem.builder()
                    .name("Cheese Cake")
                    .description("Decadent baked New York cheesecake slice layered with sweet strawberry jam preserve.")
                    .price(new BigDecimal("9.00"))
                    .category(MenuCategory.DESSERT)
                    .available(true)
                    .build();

            MenuItem item15 = MenuItem.builder()
                    .name("Apple Crumble")
                    .description("Warm sweet apple pie filling baked under a golden butter flour cookie crumble toppings.")
                    .price(new BigDecimal("8.00"))
                    .category(MenuCategory.DESSERT)
                    .available(true)
                    .build();

            menuItemRepository.saveAll(List.of(
                    item1, item2, item3, item4, item5, item6, item7,
                    item8, item9, item10, item11, item12, item13, item14, item15
            ));
            System.out.println("Seeded 15 menu items.");
        }
    }
}
