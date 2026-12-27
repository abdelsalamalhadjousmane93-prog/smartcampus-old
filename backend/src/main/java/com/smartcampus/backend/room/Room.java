package com.smartcampus.backend.room;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.BatchSize;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 100)
    private String building;

    @Column(name = "floor_number", nullable = false)
    private int floor;

    @Column(nullable = false)
    private int capacity;

    @Enumerated(EnumType.STRING)
    @Column(name = "room_type", nullable = false, length = 20)
    private RoomType type;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private boolean active = true;

    @ManyToMany
    @BatchSize(size = 50)
    @JoinTable(
            name = "room_equipment",
            joinColumns = @JoinColumn(name = "room_id"),
            inverseJoinColumns = @JoinColumn(name = "equipment_id"))
    private Set<Equipment> equipment = new HashSet<>();

    protected Room() {
        // required by JPA
    }

    public Room(String name, String building, int floor, int capacity, RoomType type, String description) {
        this.name = name;
        this.building = building;
        this.floor = floor;
        this.capacity = capacity;
        this.type = type;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getBuilding() {
        return building;
    }

    public int getFloor() {
        return floor;
    }

    public int getCapacity() {
        return capacity;
    }

    public RoomType getType() {
        return type;
    }

    public String getDescription() {
        return description;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    /** Replaces every editable attribute (used by the administration space). */
    public void update(String name, String building, int floor, int capacity, RoomType type, String description) {
        this.name = name;
        this.building = building;
        this.floor = floor;
        this.capacity = capacity;
        this.type = type;
        this.description = description;
    }

    public void replaceEquipment(Set<Equipment> newEquipment) {
        this.equipment.clear();
        this.equipment.addAll(newEquipment);
    }

    public Set<Equipment> getEquipment() {
        return equipment;
    }
}
