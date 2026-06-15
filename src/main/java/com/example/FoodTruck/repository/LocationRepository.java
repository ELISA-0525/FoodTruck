package com.example.FoodTruck.repository;

import com.example.FoodTruck.model.LocationModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LocationRepository extends JpaRepository<LocationModel, Integer> {
}
