package com.example.FoodTruck.controller;

import com.example.FoodTruck.model.IngredientModel;
import com.example.FoodTruck.model.MenuModel;
import com.example.FoodTruck.service.MenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/menudb")

public class MenuController {

    @Autowired
    private MenuService menuService;

    @PostMapping("/addMenuItem")
    public MenuModel addMenuItem(@RequestBody MenuModel menuItem)
    {
        return menuService.saveMenuItem(menuItem);
    }

    @GetMapping("/getMenuItems")
    public List<MenuModel> getMenuItems()
    {
        return menuService.getMenuItems();
    }

    @DeleteMapping("/deleteMenuItem/{mid}")
    public String deleteMenuItem(@PathVariable int mid)
    {
        return menuService.deleteMenuItem(mid);
    }

    @PutMapping("/updateMenuItem/{mid}")
    public MenuModel updateMenuItem(@PathVariable int mid, @RequestBody MenuModel menuItem)
    {
        return menuService.updateMenuItem(mid, menuItem);
    }

    // ── Ingredient / Stock Endpoints ──────────────────────────────────────────

    @PostMapping("/addIngredient")
    public IngredientModel addIngredient(@RequestBody IngredientModel ingredient)
    {
        return menuService.saveIngredient(ingredient);
    }

    @GetMapping("/getIngredients")
    public List<IngredientModel> getAllIngredients()
    {
        return menuService.getAllIngredients();
    }

    @GetMapping("/getIngredients/{mid}")
    public List<IngredientModel> getIngredientsByMenuItem(@PathVariable int mid)
    {
        return menuService.getIngredientsByMenuItem(mid);
    }

    // Owner toggles ingredient stock: PATCH /api/menudb/updateStock/1?inStock=false
    @PatchMapping("/updateStock/{iid}")
    public IngredientModel updateIngredientStock(@PathVariable int iid, @RequestParam boolean inStock)
    {
        return menuService.updateIngredientStock(iid, inStock);
    }

}
