package com.example.FoodTruck.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.FoodTruck.model.CustomerModel;
import com.example.FoodTruck.service.CustomerService;

import java.util.List;

@RestController
@RequestMapping("api/customerdb")

public class CustomerController {
    @Autowired
    private CustomerService customerService;

    @PostMapping("/addCustomer")
    public CustomerModel addCustomer(@RequestBody CustomerModel customer)
    {
        return customerService.saveCustomer(customer);
    }

    @GetMapping("/getCustomers")
    public List<CustomerModel> getCustomers()
    {
        return customerService.getCustomers();
    }

    @DeleteMapping("/deleteCustomer/{cid}")
    public String deleteCustomer(@PathVariable long cid)
    {
        return customerService.deleteCustomer(cid);
    }

    @PutMapping("/updateCustomer/{cid}")
    public CustomerModel updateCustomer(@PathVariable long cid, @RequestBody CustomerModel customer)
    {
        return customerService.updateCustomer(cid, customer);
    }
}
