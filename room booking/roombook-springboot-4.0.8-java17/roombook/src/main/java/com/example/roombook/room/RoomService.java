package com.example.roombook.room;

import com.example.roombook.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @Transactional(readOnly = true)
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
    }

    public Room createRoom(Room room) {
        if (roomRepository.existsByNameIgnoreCase(room.getName())) {
            throw new IllegalArgumentException("Room name already exists.");
        }
        return roomRepository.save(room);
    }

    public Room updateRoom(Long id, Room updatedRoom) {
        Room room = getRoomById(id);

        if (!room.getName().equalsIgnoreCase(updatedRoom.getName())
                && roomRepository.existsByNameIgnoreCase(updatedRoom.getName())) {
            throw new IllegalArgumentException("Room name already exists.");
        }

        room.setName(updatedRoom.getName());
        room.setCapacity(updatedRoom.getCapacity());
        room.setProjector(updatedRoom.isProjector());
        room.setWhiteboard(updatedRoom.isWhiteboard());

        return roomRepository.save(room);
    }

    public void deleteRoom(Long id) {
        Room room = getRoomById(id);
        roomRepository.delete(room);
    }
}
