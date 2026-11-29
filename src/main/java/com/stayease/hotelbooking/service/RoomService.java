package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.HotelBranch;
import com.stayease.hotelbooking.entity.Room;
import com.stayease.hotelbooking.entity.RoomType;
import com.stayease.hotelbooking.repository.HotelBranchRepository;
import com.stayease.hotelbooking.repository.RoomRepository;
import com.stayease.hotelbooking.repository.RoomTypeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class RoomService {

    private static final Set<String> STATUSES = Set.of("ACTIVE", "MAINTENANCE", "INACTIVE");

    private final RoomRepository roomRepository;
    private final HotelBranchRepository branchRepository;
    private final RoomTypeRepository roomTypeRepository;

    public RoomService(RoomRepository roomRepository,
                       HotelBranchRepository branchRepository,
                       RoomTypeRepository roomTypeRepository) {
        this.roomRepository = roomRepository;
        this.branchRepository = branchRepository;
        this.roomTypeRepository = roomTypeRepository;
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public Optional<Room> getRoomById(Integer id) {
        return roomRepository.findById(id);
    }

    public List<Room> getRoomsByBranch(Integer branchId) {
        return roomRepository.findByBranch_BranchId(branchId);
    }

    public List<Room> getRoomsByType(Integer roomTypeId) {
        return roomRepository.findByRoomType_RoomTypeId(roomTypeId);
    }

    public List<Room> getRoomsByStatus(String status) {
        return roomRepository.findByRoomStatus(status);
    }

    @Transactional
    public Room saveRoom(Room room) {
        room.setRoomId(null);
        room.setRoomStatus(normalizeStatus(room.getRoomStatus()));
        room.setBranch(resolveBranch(room));
        room.setRoomType(resolveRoomType(room));
        return roomRepository.saveAndFlush(room);
    }

    @Transactional
    public Room updateRoom(Integer id, Room updated) {
        Room existing = roomRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Room not found"));
        existing.setBranch(resolveBranch(updated));
        existing.setRoomType(resolveRoomType(updated));
        existing.setRoomNumber(updated.getRoomNumber());
        existing.setFloor(updated.getFloor());
        existing.setRoomStatus(normalizeStatus(updated.getRoomStatus()));
        return roomRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteRoom(Integer id) {
        if (!roomRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Room not found");
        }
        roomRepository.deleteById(id);
        roomRepository.flush();
    }

    private String normalizeStatus(String status) {
        String value = status == null ? "" : status.trim().toUpperCase();
        if (!STATUSES.contains(value)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Room status must be ACTIVE, MAINTENANCE or INACTIVE");
        }
        return value;
    }

    private HotelBranch resolveBranch(Room room) {
        Integer id = room.getBranch() == null ? null : room.getBranch().getBranchId();
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel branch is required");
        }
        return branchRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel branch not found"));
    }

    private RoomType resolveRoomType(Room room) {
        Integer id = room.getRoomType() == null ? null : room.getRoomType().getRoomTypeId();
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Room type is required");
        }
        return roomTypeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Room type not found"));
    }
}
