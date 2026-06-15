package com.example.FoodTruck.controller;

import com.example.FoodTruck.model.LocationModel;
import com.example.FoodTruck.service.LocationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/locationdb")

public class LocationController {

    @Autowired
    private LocationService locationService;

    // Owner sets today's truck location
    @PostMapping("/addLocation")
    public LocationModel addLocation(@RequestBody LocationModel location)
    {
        return locationService.saveLocation(location);
    }

    // Customer and owner fetch the current location
    @GetMapping("/getLocation")
    public LocationModel getLocation()
    {
        return locationService.getLocation();
    }

    // Owner updates the existing location record
    @PutMapping("/updateLocation/{lid}")
    public LocationModel updateLocation(@PathVariable int lid, @RequestBody LocationModel location)
    {
        return locationService.updateLocation(lid, location);
    }

    @DeleteMapping("/deleteLocation/{lid}")
    public String deleteLocation(@PathVariable int lid)
    {
        return locationService.deleteLocation(lid);
    }

}
