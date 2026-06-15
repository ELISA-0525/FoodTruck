package com.example.FoodTruck.service;

import com.example.FoodTruck.model.LocationModel;
import com.example.FoodTruck.repository.LocationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service

public class LocationService {

    @Autowired
    private LocationRepository locationRepository;

    // Get the current truck location (latest entry)
    public LocationModel getLocation()
    {
        List<LocationModel> locations = locationRepository.findAll();

        if (!locations.isEmpty())
        {
            return locations.get(locations.size() - 1);
        }
        else
        {
            return null;
        }
    }

    // Owner sets the truck location for today
    public LocationModel saveLocation(LocationModel location)
    {
        return locationRepository.save(location);
    }

    // Owner updates the existing truck location
    public LocationModel updateLocation(int lid, LocationModel location)
    {
        LocationModel haveLocation = locationRepository.findById(lid).orElse(null);

        if (haveLocation != null)
        {
            haveLocation.setAddress(location.getAddress());
            haveLocation.setLat(location.getLat());
            haveLocation.setLng(location.getLng());

            return locationRepository.save(haveLocation);
        }
        else
        {
            return null;
        }
    }

    public String deleteLocation(int lid)
    {
        locationRepository.deleteById(lid);
        return "Successfully Deleted";
    }

}
