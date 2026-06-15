package com.example.FoodTruck.model;

import jakarta.persistence.*;

@Entity
@Table(name = "Ingredient")

public class IngredientModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer iid;

    private String name;
    private boolean inStock;

    // Which menu item this ingredient belongs to
    @ManyToOne
    @JoinColumn(name = "mid", referencedColumnName = "mid")
    private MenuModel menuItem;

    public IngredientModel() {
    }

    public Integer getIid() {
        return iid;
    }

    public void setIid(Integer iid) {
        this.iid = iid;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public boolean isInStock() {
        return inStock;
    }

    public void setInStock(boolean inStock) {
        this.inStock = inStock;
    }

    public MenuModel getMenuItem() {
        return menuItem;
    }

    public void setMenuItem(MenuModel menuItem) {
        this.menuItem = menuItem;
    }

}
