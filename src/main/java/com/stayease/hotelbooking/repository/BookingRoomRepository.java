
package com.stayease.hotelbooking.repository;

import com.stayease.hotelbooking.entity.BookingRoom;
import com.stayease.hotelbooking.entity.BookingRoomId;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;

import java.util.List;

public interface BookingRoomRepository
        extends JpaRepository<BookingRoom, BookingRoomId> {

    List<BookingRoom> findByBooking_BookingId(Integer bookingId);

    List<BookingRoom> findByRoom_RoomId(Integer roomId);

    @Query("""
            SELECT COUNT(br)
            FROM BookingRoom br
            WHERE br.room.roomId = :roomId
            AND br.booking.bookingId <> :bookingId
            AND br.booking.bookingStatus IN ('PENDING', 'CONFIRMED')
            AND br.booking.checkInDate < :checkOutDate
            AND br.booking.checkOutDate > :checkInDate
            """)
    long countOverlappingBookingsForRoom(
            @Param("roomId") Integer roomId,
            @Param("bookingId") Integer bookingId,
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate);
}
