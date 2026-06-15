package com.example.FoodTruck.repository;

import com.example.FoodTruck.model.OrderModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<OrderModel, Integer> {
    List<OrderModel> findByStatus(String status);
}
