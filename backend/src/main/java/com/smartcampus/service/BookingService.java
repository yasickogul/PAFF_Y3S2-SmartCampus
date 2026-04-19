package com.smartcampus.service;

import com.smartcampus.exception.BookingConflictException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.model.Booking;
import com.smartcampus.model.Booking.BookingStatus;
import com.smartcampus.model.User;
import com.smartcampus.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;

    public List<Booking> getMyBookings(String userId) {
        return bookingRepository.findByUserIdOrderByBookingDateDescStartTimeDesc(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByBookingDateDescStartTimeDesc();
    }

    public Booking getById(String id) {
        return bookingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", id));
    }

    public Booking create(Booking booking) {
        checkConflict(booking, null);
        booking.setStatus(BookingStatus.PENDING);
        // Sync IDs from DBRef objects for queryability
        if (booking.getUser() != null)     booking.setUserId(booking.getUser().getId());
        if (booking.getResource() != null) booking.setResourceId(booking.getResource().getId());
        return bookingRepository.save(booking);
    }

    public Booking review(String bookingId, User admin, BookingStatus decision, String reason) {
        if (decision != BookingStatus.APPROVED && decision != BookingStatus.REJECTED) {
            throw new IllegalArgumentException("Decision must be APPROVED or REJECTED");
        }
        Booking booking = getById(bookingId);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only PENDING bookings can be reviewed");
        }
        if (decision == BookingStatus.APPROVED) {
            checkConflict(booking, bookingId);
        }
        booking.setStatus(decision);
        booking.setReviewedBy(admin);
        booking.setReviewedById(admin.getId());
        booking.setReviewReason(reason);
        Booking saved = bookingRepository.save(booking);
        notificationService.notifyBookingReviewed(saved);
        return saved;
    }

    public Booking cancel(String bookingId, User requestingUser) {
        Booking booking = getById(bookingId);
        boolean isOwner = booking.getUserId().equals(requestingUser.getId());
        boolean isAdmin = requestingUser.getRole() == User.Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new SecurityException("You are not allowed to cancel this booking");
        }
        if (booking.getStatus() != BookingStatus.APPROVED
                && booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only APPROVED or PENDING bookings can be cancelled");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        return bookingRepository.save(booking);
    }

    private void checkConflict(Booking booking, String excludeId) {
        List<Booking> conflicts = bookingRepository.findConflicting(
            booking.getResourceId() != null ? booking.getResourceId()
                : (booking.getResource() != null ? booking.getResource().getId() : null),
            booking.getBookingDate(),
            booking.getStartTime(),
            booking.getEndTime(),
            excludeId
        );
        if (!conflicts.isEmpty()) {
            throw new BookingConflictException("The resource is already booked during this time slot");
        }
    }
}
