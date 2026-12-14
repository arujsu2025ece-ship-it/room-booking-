package com.example.roombook.room;

import jakarta.persistence.*;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private Integer capacity;

    @Column(nullable = false)
    private boolean projector;

    @Column(nullable = false)
    private boolean whiteboard;

    public Room() {
    }

    public Room(String name, Integer capacity, boolean projector, boolean whiteboard) {
        this.name = name;
        this.capacity = capacity;
        this.projector = projector;
        this.whiteboard = whiteboard;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public Integer getCapacity() { return capacity; }
    public boolean isProjector() { return projector; }
    public boolean isWhiteboard() { return whiteboard; }

    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public void setProjector(boolean projector) { this.projector = projector; }
    public void setWhiteboard(boolean whiteboard) { this.whiteboard = whiteboard; }
}
