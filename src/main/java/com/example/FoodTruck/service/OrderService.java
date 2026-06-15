package com.example.FoodTruck.service;

import com.example.FoodTruck.model.CustomerModel;
import com.example.FoodTruck.model.MenuModel;
import com.example.FoodTruck.model.OrderModel;
import com.example.FoodTruck.repository.CustomerRepository;
import com.example.FoodTruck.repository.MenuRepository;
import com.example.FoodTruck.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service

public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private MenuRepository menuRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private NotificationService notificationService;

    public OrderModel saveOrder(OrderModel order)
    {
        // Fetch the menu item from the database to get its actual price
        MenuModel menuItem = menuRepository.findById(order.getMenuItem().getMid()).orElse(null);

        // Fetch the customer from the database
        CustomerModel customer = customerRepository.findById(order.getCustomer().getCid()).orElse(null);

        if (menuItem == null)
        {
            throw new RuntimeException("Menu item with ID " + order.getMenuItem().getMid() + " not found.");
        }

        if (customer == null)
        {
            throw new RuntimeException("Customer with ID " + order.getCustomer().getCid() + " not found.");
        }

        if (!menuItem.isAvailable())
        {
            throw new RuntimeException("Menu item '" + menuItem.getName() + "' is currently unavailable.");
        }

        order.setMenuItem(menuItem);
        order.setCustomer(customer);

        double price = menuItem.getPrice();
        int qty = order.getQuantity();
        double total = price * qty;

        // Apply a 10% discount if quantity is greater than 3
        if (qty > 3)
        {
            double discount = total * 0.10;
            total = total - discount;
        }

        order.setTotalprice(total);
        order.setStatus("pending");

        // Set the current date if no date is provided
        if (order.getDate() == null)
        {
            order.setDate(LocalDate.now());
        }

        return orderRepository.save(order);
    }

    public List<OrderModel> getOrders()
    {
        return orderRepository.findAll();
    }

    public List<OrderModel> getOrdersByStatus(String status)
    {
        return orderRepository.findByStatus(status);
    }

    public OrderModel getOrderById(int oid)
    {
        return orderRepository.findById(oid).orElse(null);
    }

    // Owner accepts or marks order as ready or done
    public OrderModel updateOrderStatus(int oid, String status)
    {
        OrderModel haveOrder = orderRepository.findById(oid).orElse(null);

        if (haveOrder != null)
        {
            haveOrder.setStatus(status);
            OrderModel savedOrder = orderRepository.save(haveOrder);

            // When status is "ready" → send email notification to customer
            if (status.equals("ready"))
            {
                notificationService.sendOrderReadyEmail(savedOrder);
            }

            return savedOrder;
        }
        else
        {
            return null;
        }
    }

    public String deleteOrder(int oid)
    {
        orderRepository.deleteById(oid);
        return "Successfully Deleted";
    }

}
