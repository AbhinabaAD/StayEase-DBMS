package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Booking;
import com.stayease.hotelbooking.entity.Review;
import com.stayease.hotelbooking.repository.BookingRepository;
import com.stayease.hotelbooking.repository.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;

    public ReviewService(ReviewRepository reviewRepository,
                         BookingRepository bookingRepository) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<Review> getAllReviews() {
        return reviewRepository.findAll();
    }

    public Optional<Review> getReviewById(Integer id) {
        return reviewRepository.findById(id);
    }

    public Optional<Review> getReviewByBooking(Integer bookingId) {
        return reviewRepository.findByBooking_BookingId(bookingId);
    }

    @Transactional
    public Review saveReview(Review review) {
        Booking booking = resolveBooking(review);
        if (reviewRepository.findByBooking_BookingId(booking.getBookingId()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This booking already has a review");
        }
        review.setReviewId(null);
        review.setBooking(booking);
        return reviewRepository.saveAndFlush(review);
    }

    @Transactional
    public Review updateReview(Integer id, Review updated) {
        Review existing = reviewRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found"));
        Booking booking = resolveBooking(updated);
        Optional<Review> sameBooking = reviewRepository.findByBooking_BookingId(booking.getBookingId());
        if (sameBooking.isPresent() && !sameBooking.get().getReviewId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This booking already has a review");
        }
        existing.setBooking(booking);
        existing.setRating(updated.getRating());
        existing.setComments(updated.getComments());
        existing.setReviewDate(updated.getReviewDate());
        return reviewRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteReview(Integer id) {
        if (!reviewRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found");
        }
        reviewRepository.deleteById(id);
        reviewRepository.flush();
    }

    private Booking resolveBooking(Review review) {
        Integer bookingId = review.getBooking() == null ? null : review.getBooking().getBookingId();
        if (bookingId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking is required");
        }
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking not found"));
    }
}
