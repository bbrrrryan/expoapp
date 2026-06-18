package com.example.backend.controller;

import com.example.backend.model.MenuItem;
import com.example.backend.model.MenuCategory;
import com.example.backend.service.MenuService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public ResponseEntity<List<MenuItem>> getMenu(@RequestParam(required = false) String search) {
        if (search != null) {
            return ResponseEntity.ok(menuService.searchMenuItems(search));
        }
        return ResponseEntity.ok(menuService.getAllMenuItems());
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<MenuItem>> getMenuByCategory(@PathVariable String category) {
        try {
            MenuCategory cat = MenuCategory.valueOf(category.toUpperCase());
            return ResponseEntity.ok(menuService.getMenuItemsByCategory(cat));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
