package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Booking;
import com.stayease.hotelbooking.entity.BookingService;
import com.stayease.hotelbooking.entity.HotelServiceEntity;
import com.stayease.hotelbooking.repository.BookingRepository;
import com.stayease.hotelbooking.repository.BookingServiceRepository;
import com.stayease.hotelbooking.repository.HotelServiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class BookingServiceManager {

    private final BookingServiceRepository bookingServiceRepository;
    private final BookingRepository bookingRepository;
    private final HotelServiceRepository hotelServiceRepository;

    public BookingServiceManager(BookingServiceRepository bookingServiceRepository,
                                 BookingRepository bookingRepository,
                                 HotelServiceRepository hotelServiceRepository) {
        this.bookingServiceRepository = bookingServiceRepository;
        this.bookingRepository = bookingRepository;
        this.hotelServiceRepository = hotelServiceRepository;
    }

    public List<BookingService> getAllBookingServices() {
        return bookingServiceRepository.findAll();
    }

    public Optional<BookingService> getBookingServiceById(Integer id) {
        return bookingServiceRepository.findById(id);
    }

    public List<BookingService> getServicesByBooking(Integer bookingId) {
        return bookingServiceRepository.findByBooking_BookingId(bookingId);
    }

    public List<BookingService> getBookingsByService(Integer serviceId) {
        return bookingServiceRepository.findByService_ServiceId(serviceId);
    }

    @Transactional
    public BookingService saveBookingService(BookingService bookingService) {
        bookingService.setBookingServiceId(null);
        resolveReferences(bookingService);
        return bookingServiceRepository.saveAndFlush(bookingService);
    }

    @Transactional
    public BookingService updateBookingService(Integer id, BookingService updated) {
        BookingService existing = bookingServiceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking service not found"));
        resolveReferences(updated);
        existing.setBooking(updated.getBooking());
        existing.setService(updated.getService());
        existing.setServiceDate(updated.getServiceDate());
        existing.setQuantity(updated.getQuantity());
        existing.setUnitPrice(updated.getUnitPrice());
        return bookingServiceRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteBookingService(Integer id) {
        if (!bookingServiceRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking service not found");
        }
        bookingServiceRepository.deleteById(id);
        bookingServiceRepository.flush();
    }

    /** Loads the booking and service, and checks the service is offered by the booking's branch. */
    private void resolveReferences(BookingService bookingService) {
        Integer bookingId = bookingService.getBooking() == null
                ? null : bookingService.getBooking().getBookingId();
        Integer serviceId = bookingService.getService() == null
                ? null : bookingService.getService().getServiceId();
        if (bookingId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking is required");
        }
        if (serviceId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel service is required");
        }
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking not found"));
        HotelServiceEntity service = hotelServiceRepository.findById(serviceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel service not found"));
        if (!booking.getBranch().getBranchId().equals(service.getBranch().getBranchId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Service does not belong to the booking branch");
        }
        bookingService.setBooking(booking);
        bookingService.setService(service);
    }
}
