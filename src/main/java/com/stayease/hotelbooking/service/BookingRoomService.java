package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Booking;
import com.stayease.hotelbooking.entity.BookingRoom;
import com.stayease.hotelbooking.entity.BookingRoomId;
import com.stayease.hotelbooking.entity.Room;
import com.stayease.hotelbooking.repository.BookingRoomRepository;
import com.stayease.hotelbooking.repository.BookingRepository;
import com.stayease.hotelbooking.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class BookingRoomService {

    private final BookingRoomRepository bookingRoomRepository;
    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;

    public BookingRoomService(
            BookingRoomRepository bookingRoomRepository,
            BookingRepository bookingRepository,
            RoomRepository roomRepository) {
        this.bookingRoomRepository = bookingRoomRepository;
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
    }

    public List<BookingRoom> getAllAllocations() {
        return bookingRoomRepository.findAll();
    }

    public Optional<BookingRoom> getAllocationById(BookingRoomId id) {
        return bookingRoomRepository.findById(id);
    }

    public List<BookingRoom> getRoomsByBooking(Integer bookingId) {
        return bookingRoomRepository.findByBooking_BookingId(bookingId);
    }

    public List<BookingRoom> getBookingsByRoom(Integer roomId) {
        return bookingRoomRepository.findByRoom_RoomId(roomId);
    }

    @Transactional
    public BookingRoom saveAllocation(BookingRoom allocation) {
        if (allocation.getBooking() == null || allocation.getBooking().getBookingId() == null
                || allocation.getRoom() == null || allocation.getRoom().getRoomId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Booking and room are required");
        }

        Integer bookingId = allocation.getBooking().getBookingId();
        Integer roomId = allocation.getRoom().getRoomId();

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        if (!"PENDING".equalsIgnoreCase(booking.getBookingStatus())
                && !"CONFIRMED".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rooms can only be allocated to pending or confirmed bookings");
        }

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Room not found"));

        if (!booking.getBranch().getBranchId()
                .equals(room.getBranch().getBranchId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Room does not belong to the booking branch");
        }

        if (!"ACTIVE".equalsIgnoreCase(room.getRoomStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Room is not active");
        }

        if (bookingRoomRepository.existsById(new BookingRoomId(bookingId, roomId))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This room is already allocated to this booking");
        }

        long overlappingBookings = bookingRoomRepository.countOverlappingBookingsForRoom(
                roomId,
                bookingId,
                booking.getCheckInDate(),
                booking.getCheckOutDate());

        if (overlappingBookings > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Room is already booked for the selected dates");
        }

        allocation.setBooking(booking);
        allocation.setRoom(room);

        return bookingRoomRepository.saveAndFlush(allocation);
    }

    /** Only the agreed nightly rate can change; the booking/room pair is the primary key. */
    @Transactional
    public BookingRoom updateAllocation(BookingRoomId id, BookingRoom updated) {
        BookingRoom existing = bookingRoomRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Room allocation not found"));
        existing.setAgreedRatePerNight(updated.getAgreedRatePerNight());
        return bookingRoomRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteAllocation(BookingRoomId id) {
        if (!bookingRoomRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Room allocation not found");
        }
        bookingRoomRepository.deleteById(id);
        bookingRoomRepository.flush();
    }
}
