package com.example.FoodTruck.service;

import com.example.FoodTruck.model.CustomerModel;
import com.example.FoodTruck.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service

public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    public CustomerModel saveCustomer(CustomerModel customer)
    {
        return customerRepository.save(customer);
    }

    public List<CustomerModel> getCustomers()
    {
        return customerRepository.findAll();
    }

    public String deleteCustomer(long cid)
    {
        customerRepository.deleteById(cid);
        return "Successfully Deleted";
    }

    public CustomerModel updateCustomer(long cid, CustomerModel customer)
    {
        CustomerModel haveCustomer = customerRepository.findById(cid).orElse(null);

        if (haveCustomer != null)
        {
            haveCustomer.setFirstname(customer.getFirstname());
            haveCustomer.setLastname(customer.getLastname());
            haveCustomer.setEmail(customer.getEmail());
            haveCustomer.setPhoneno(customer.getPhoneno());

            return customerRepository.save(haveCustomer);
        }
        else
        {
            return null;
        }
    }

}
