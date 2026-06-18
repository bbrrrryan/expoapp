package com.example.backend.service;

import com.example.backend.model.MenuItem;
import com.example.backend.model.MenuCategory;
import com.example.backend.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public List<MenuItem> getAllMenuItems() {
        return menuItemRepository.findAll();
    }

    public List<MenuItem> getMenuItemsByCategory(MenuCategory category) {
        return menuItemRepository.findByCategory(category);
    }

    public List<MenuItem> searchMenuItems(String name) {
        if (name == null || name.trim().isEmpty()) {
            return getAllMenuItems();
        }
        return menuItemRepository.findByNameContainingIgnoreCase(name);
    }

    public MenuItem getMenuItemById(Long id) {
        return menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found with id: " + id));
    }
}
