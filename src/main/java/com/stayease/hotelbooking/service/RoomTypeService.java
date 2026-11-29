package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.RoomType;
import com.stayease.hotelbooking.repository.RoomTypeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class RoomTypeService {

    private final RoomTypeRepository roomTypeRepository;

    public RoomTypeService(RoomTypeRepository roomTypeRepository) {
        this.roomTypeRepository = roomTypeRepository;
    }

    public List<RoomType> getAllRoomTypes() {
        return roomTypeRepository.findAll();
    }

    public Optional<RoomType> getRoomTypeById(Integer id) {
        return roomTypeRepository.findById(id);
    }

    public Optional<RoomType> getRoomTypeByName(String name) {
        return roomTypeRepository.findByTypeName(name);
    }

    @Transactional
    public RoomType saveRoomType(RoomType roomType) {
        if (roomTypeRepository.findByTypeName(roomType.getTypeName()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "A room type with this name already exists");
        }
        roomType.setRoomTypeId(null);
        return roomTypeRepository.saveAndFlush(roomType);
    }

    @Transactional
    public RoomType updateRoomType(Integer id, RoomType updated) {
        RoomType existing = roomTypeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Room type not found"));
        Optional<RoomType> sameName = roomTypeRepository.findByTypeName(updated.getTypeName());
        if (sameName.isPresent() && !sameName.get().getRoomTypeId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "A room type with this name already exists");
        }
        existing.setTypeName(updated.getTypeName());
        existing.setCapacity(updated.getCapacity());
        existing.setDescription(updated.getDescription());
        return roomTypeRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteRoomType(Integer id) {
        if (!roomTypeRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Room type not found");
        }
        roomTypeRepository.deleteById(id);
        roomTypeRepository.flush();
    }
}
