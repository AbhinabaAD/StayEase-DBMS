package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Booking;
import com.stayease.hotelbooking.entity.Payment;
import com.stayease.hotelbooking.repository.BookingRepository;
import com.stayease.hotelbooking.repository.PaymentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class PaymentService {

    private static final Set<String> METHODS = Set.of("CASH", "CARD", "UPI", "NET_BANKING");
    private static final Set<String> STATUSES = Set.of("PENDING", "SUCCESS", "FAILED", "REFUNDED");

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;

    public PaymentService(PaymentRepository paymentRepository,
                          BookingRepository bookingRepository) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Optional<Payment> getPaymentById(Integer id) {
        return paymentRepository.findById(id);
    }

    public List<Payment> getPaymentsByBooking(Integer bookingId) {
        return paymentRepository.findByBooking_BookingId(bookingId);
    }

    public List<Payment> getPaymentsByStatus(String status) {
        return paymentRepository.findByPaymentStatus(status);
    }

    public List<Payment> getPaymentsByMethod(String method) {
        return paymentRepository.findByPaymentMethod(method);
    }

    @Transactional
    public Payment savePayment(Payment payment) {
        payment.setPaymentId(null);
        prepare(payment);
        return paymentRepository.saveAndFlush(payment);
    }

    @Transactional
    public Payment updatePayment(Integer id, Payment updated) {
        Payment existing = paymentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        prepare(updated);
        existing.setBooking(updated.getBooking());
        existing.setPaymentDate(updated.getPaymentDate());
        existing.setAmount(updated.getAmount());
        existing.setPaymentMethod(updated.getPaymentMethod());
        existing.setPaymentStatus(updated.getPaymentStatus());
        existing.setTransactionReference(updated.getTransactionReference());
        return paymentRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deletePayment(Integer id) {
        if (!paymentRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found");
        }
        paymentRepository.deleteById(id);
        paymentRepository.flush();
    }

    /** Validates enum-like values, resolves the booking and normalises the optional reference. */
    private void prepare(Payment payment) {
        String method = payment.getPaymentMethod() == null ? "" : payment.getPaymentMethod().trim().toUpperCase();
        if (!METHODS.contains(method)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Payment method must be CASH, CARD, UPI or NET_BANKING");
        }
        String status = payment.getPaymentStatus() == null ? "" : payment.getPaymentStatus().trim().toUpperCase();
        if (!STATUSES.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Payment status must be PENDING, SUCCESS, FAILED or REFUNDED");
        }
        payment.setPaymentMethod(method);
        payment.setPaymentStatus(status);

        // TransactionReference is UNIQUE, so blank strings must be stored as NULL
        String reference = payment.getTransactionReference();
        if (reference == null || reference.isBlank()) {
            payment.setTransactionReference(null);
        } else {
            payment.setTransactionReference(reference.trim());
        }

        Integer bookingId = payment.getBooking() == null ? null : payment.getBooking().getBookingId();
        if (bookingId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking is required");
        }
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking not found"));
        payment.setBooking(booking);
    }
}
