package com.example.FoodTruck.model;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "Orders")

public class OrderModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer oid;

    // Foreign key to Customer
    @ManyToOne
    @JoinColumn(name = "cid", referencedColumnName = "cid")
    private CustomerModel customer;

    // Foreign key to MenuItem
    @ManyToOne
    @JoinColumn(name = "mid", referencedColumnName = "mid")
    private MenuModel menuItem;

    private int quantity;
    private Double totalprice;
    private String status;
    private LocalDate date;

    public OrderModel() {
    }

    public Integer getOid() {
        return oid;
    }

    public void setOid(Integer oid) {
        this.oid = oid;
    }

    public CustomerModel getCustomer() {
        return customer;
    }

    public void setCustomer(CustomerModel customer) {
        this.customer = customer;
    }

    public MenuModel getMenuItem() {
        return menuItem;
    }

    public void setMenuItem(MenuModel menuItem) {
        this.menuItem = menuItem;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public Double getTotalprice() {
        return totalprice;
    }

    public void setTotalprice(Double totalprice) {
        this.totalprice = totalprice;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }
}
