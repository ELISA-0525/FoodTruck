package com.example.FoodTruck.repository;

import com.example.FoodTruck.model.MenuModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRepository extends JpaRepository<MenuModel, Integer> {
}
