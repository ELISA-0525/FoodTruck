package com.example.FoodTruck.repository;

import com.example.FoodTruck.model.IngredientModel;
import com.example.FoodTruck.model.MenuModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IngredientRepository extends JpaRepository<IngredientModel, Integer> {
    List<IngredientModel> findByMenuItem(MenuModel menuItem);
}
