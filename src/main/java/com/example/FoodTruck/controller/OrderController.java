package com.example.FoodTruck.controller;

import com.example.FoodTruck.model.OrderModel;
import com.example.FoodTruck.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/orderdb")

public class OrderController {

    @Autowired
    private OrderService orderService;

    // Customer places an order
    @PostMapping("/addOrder")
    public OrderModel addOrder(@RequestBody OrderModel order)
    {
        return orderService.saveOrder(order);
    }

    // Owner sees all orders
    @GetMapping("/getOrders")
    public List<OrderModel> getOrders()
    {
        return orderService.getOrders();
    }

    // Owner filters orders by status: pending / accepted / ready / done
    @GetMapping("/getOrders/{status}")
    public List<OrderModel> getOrdersByStatus(@PathVariable String status)
    {
        return orderService.getOrdersByStatus(status);
    }

    // Get single order by ID
    @GetMapping("/getOrder/{oid}")
    public OrderModel getOrderById(@PathVariable int oid)
    {
        return orderService.getOrderById(oid);
    }

    // Owner updates order status: accepted → ready → done
    // When status becomes "ready", email is automatically sent to the customer
    @PatchMapping("/updateStatus/{oid}")
    public OrderModel updateOrderStatus(@PathVariable int oid, @RequestParam String status)
    {
        return orderService.updateOrderStatus(oid, status);
    }

    @DeleteMapping("/deleteOrder/{oid}")
    public String deleteOrder(@PathVariable int oid)
    {
        return orderService.deleteOrder(oid);
    }

}
