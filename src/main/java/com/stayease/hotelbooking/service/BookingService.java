package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Booking;
import com.stayease.hotelbooking.entity.BookingRoom;
import com.stayease.hotelbooking.entity.Customer;
import com.stayease.hotelbooking.entity.HotelBranch;
import com.stayease.hotelbooking.repository.BookingRepository;
import com.stayease.hotelbooking.repository.BookingRoomRepository;
import com.stayease.hotelbooking.repository.CustomerRepository;
import com.stayease.hotelbooking.repository.HotelBranchRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class BookingService {

    private static final Set<String> STATUSES =
            Set.of("PENDING", "CONFIRMED", "CANCELLED", "COMPLETED");
    private static final Set<String> ACTIVE_STATUSES = Set.of("PENDING", "CONFIRMED");

    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final HotelBranchRepository branchRepository;
    private final BookingRoomRepository bookingRoomRepository;

    public BookingService(BookingRepository bookingRepository,
                          CustomerRepository customerRepository,
                          HotelBranchRepository branchRepository,
                          BookingRoomRepository bookingRoomRepository) {
        this.bookingRepository = bookingRepository;
        this.customerRepository = customerRepository;
        this.branchRepository = branchRepository;
        this.bookingRoomRepository = bookingRoomRepository;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Optional<Booking> getBookingById(Integer id) {
        return bookingRepository.findById(id);
    }

    public List<Booking> getBookingsByCustomer(Integer customerId) {
        return bookingRepository.findByCustomer_CustomerId(customerId);
    }

    public List<Booking> getBookingsByBranch(Integer branchId) {
        return bookingRepository.findByBranch_BranchId(branchId);
    }

    public List<Booking> getBookingsByStatus(String status) {
        return bookingRepository.findByBookingStatus(status);
    }

    @Transactional
    public Booking saveBooking(Booking booking) {
        LocalDate today = LocalDate.now();

        if (booking.getCheckInDate().isBefore(today)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Check-in date cannot be in the past");
        }

        if (!booking.getCheckOutDate().isAfter(booking.getCheckInDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Check-out date must be after check-in date");
        }

        booking.setBookingId(null);
        booking.setBookingStatus(normalizeStatus(booking.getBookingStatus()));
        booking.setCustomer(resolveCustomer(booking));
        booking.setBranch(resolveBranch(booking));
        return bookingRepository.saveAndFlush(booking);
    }

    /**
     * Updates a booking. The "check-in cannot be in the past" rule is applied only when the
     * check-in date is being changed, so historical bookings can still be completed or cancelled.
     * Existing room allocations are re-validated when dates, status or branch change.
     */
    @Transactional
    public Booking updateBooking(Integer id, Booking updated) {
        Booking existing = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        LocalDate checkIn = updated.getCheckInDate();
        LocalDate checkOut = updated.getCheckOutDate();

        if (!checkOut.isAfter(checkIn)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Check-out date must be after check-in date");
        }

        boolean checkInChanged = !checkIn.equals(existing.getCheckInDate());
        if (checkInChanged && checkIn.isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Check-in date cannot be in the past");
        }

        String newStatus = normalizeStatus(updated.getBookingStatus());
        Customer customer = resolveCustomer(updated);
        HotelBranch branch = resolveBranch(updated);

        boolean datesChanged = checkInChanged || !checkOut.equals(existing.getCheckOutDate());
        boolean statusChanged = !newStatus.equals(existing.getBookingStatus());
        boolean branchChanged = !branch.getBranchId().equals(existing.getBranch().getBranchId());

        List<BookingRoom> allocations = bookingRoomRepository.findByBooking_BookingId(id);

        if (branchChanged && !allocations.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Remove this booking's room allocations before changing its branch");
        }

        if (ACTIVE_STATUSES.contains(newStatus) && (datesChanged || statusChanged)) {
            for (BookingRoom allocation : allocations) {
                long conflicts = bookingRoomRepository.countOverlappingBookingsForRoom(
                        allocation.getRoom().getRoomId(), id, checkIn, checkOut);
                if (conflicts > 0) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Room " + allocation.getRoom().getRoomNumber()
                                    + " is already booked for the selected dates");
                }
            }
        }

        existing.setCustomer(customer);
        existing.setBranch(branch);
        if (updated.getBookingDate() != null) {
            existing.setBookingDate(updated.getBookingDate());
        }
        existing.setCheckInDate(checkIn);
        existing.setCheckOutDate(checkOut);
        existing.setBookingStatus(newStatus);
        return bookingRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteBooking(Integer id) {
        if (!bookingRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found");
        }
        bookingRepository.deleteById(id);
        bookingRepository.flush();
    }

    private String normalizeStatus(String status) {
        String value = status == null ? "" : status.trim().toUpperCase();
        if (!STATUSES.contains(value)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Booking status must be PENDING, CONFIRMED, CANCELLED or COMPLETED");
        }
        return value;
    }

    private Customer resolveCustomer(Booking booking) {
        Integer id = booking.getCustomer() == null ? null : booking.getCustomer().getCustomerId();
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Customer is required");
        }
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Customer not found"));
    }

    private HotelBranch resolveBranch(Booking booking) {
        Integer id = booking.getBranch() == null ? null : booking.getBranch().getBranchId();
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel branch is required");
        }
        return branchRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Hotel branch not found"));
    }
}
