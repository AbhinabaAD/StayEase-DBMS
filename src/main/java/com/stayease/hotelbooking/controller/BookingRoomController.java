package com.stayease.hotelbooking.controller;

import com.stayease.hotelbooking.entity.BookingRoom;
import com.stayease.hotelbooking.entity.BookingRoomId;
import com.stayease.hotelbooking.service.BookingRoomService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;

@RestController
@RequestMapping("/api/booking-rooms")
@CrossOrigin(origins = "*")
public class BookingRoomController {

    private final BookingRoomService bookingRoomService;

    public BookingRoomController(BookingRoomService bookingRoomService) {
        this.bookingRoomService = bookingRoomService;
    }

    @GetMapping
    public List<BookingRoom> getAllAllocations() {
        return bookingRoomService.getAllAllocations();
    }

    @GetMapping("/{bookingId}/{roomId}")
    public ResponseEntity<BookingRoom> getAllocationById(
            @PathVariable Integer bookingId,
            @PathVariable Integer roomId) {
        return bookingRoomService.getAllocationById(new BookingRoomId(bookingId, roomId))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/booking/{bookingId}")
    public List<BookingRoom> getRoomsByBooking(@PathVariable Integer bookingId) {
        return bookingRoomService.getRoomsByBooking(bookingId);
    }

    @GetMapping("/room/{roomId}")
    public List<BookingRoom> getBookingsByRoom(@PathVariable Integer roomId) {
        return bookingRoomService.getBookingsByRoom(roomId);
    }

    @PostMapping
    public ResponseEntity<BookingRoom> createAllocation(@Valid @RequestBody BookingRoom allocation) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingRoomService.saveAllocation(allocation));
    }

    @PutMapping("/{bookingId}/{roomId}")
    public BookingRoom updateAllocation(
            @PathVariable Integer bookingId,
            @PathVariable Integer roomId,
            @Valid @RequestBody BookingRoom allocation) {
        return bookingRoomService.updateAllocation(new BookingRoomId(bookingId, roomId), allocation);
    }

    @DeleteMapping("/{bookingId}/{roomId}")
    public ResponseEntity<Void> deleteAllocation(
            @PathVariable Integer bookingId,
            @PathVariable Integer roomId) {

        BookingRoomId id = new BookingRoomId(bookingId, roomId);
        bookingRoomService.deleteAllocation(id);
        return ResponseEntity.noContent().build();
    }
}
