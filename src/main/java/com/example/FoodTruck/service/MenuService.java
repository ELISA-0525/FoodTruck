package com.example.FoodTruck.service;

import com.example.FoodTruck.model.IngredientModel;
import com.example.FoodTruck.model.MenuModel;
import com.example.FoodTruck.repository.IngredientRepository;
import com.example.FoodTruck.repository.MenuRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service

public class MenuService {

    @Autowired
    private MenuRepository menuRepository;

    @Autowired
    private IngredientRepository ingredientRepository;

    public MenuModel saveMenuItem(MenuModel menuItem)
    {
        return menuRepository.save(menuItem);
    }

    public List<MenuModel> getMenuItems()
    {
        return menuRepository.findAll();
    }

    public String deleteMenuItem(int mid)
    {
        menuRepository.deleteById(mid);
        return "Successfully Deleted";
    }

    public MenuModel updateMenuItem(int mid, MenuModel menuItem)
    {
        MenuModel haveMenuItem = menuRepository.findById(mid).orElse(null);

        if (haveMenuItem != null)
        {
            haveMenuItem.setName(menuItem.getName());
            haveMenuItem.setDescription(menuItem.getDescription());
            haveMenuItem.setPrice(menuItem.getPrice());
            haveMenuItem.setCategory(menuItem.getCategory());
            haveMenuItem.setEmoji(menuItem.getEmoji());
            haveMenuItem.setAvailable(menuItem.isAvailable());

            return menuRepository.save(haveMenuItem);
        }
        else
        {
            return null;
        }
    }

    // ── Ingredient / Stock Management ──────────────────────────────────────

    public IngredientModel saveIngredient(IngredientModel ingredient)
    {
        return ingredientRepository.save(ingredient);
    }

    public List<IngredientModel> getAllIngredients()
    {
        return ingredientRepository.findAll();
    }

    public List<IngredientModel> getIngredientsByMenuItem(int mid)
    {
        MenuModel menuItem = menuRepository.findById(mid).orElse(null);

        if (menuItem != null)
        {
            return ingredientRepository.findByMenuItem(menuItem);
        }
        else
        {
            return null;
        }
    }

    // Toggle ingredient stock on/off — also updates the parent menu item availability
    public IngredientModel updateIngredientStock(int iid, boolean inStock)
    {
        IngredientModel haveIngredient = ingredientRepository.findById(iid).orElse(null);

        if (haveIngredient != null)
        {
            haveIngredient.setInStock(inStock);
            ingredientRepository.save(haveIngredient);

            // If any ingredient of this menu item is out of stock,
            // mark the whole menu item as unavailable
            MenuModel menuItem = haveIngredient.getMenuItem();
            List<IngredientModel> allIngredients = ingredientRepository.findByMenuItem(menuItem);

            boolean allInStock = allIngredients.stream().allMatch(IngredientModel::isInStock);
            menuItem.setAvailable(allInStock);
            menuRepository.save(menuItem);

            return haveIngredient;
        }
        else
        {
            return null;
        }
    }

}
