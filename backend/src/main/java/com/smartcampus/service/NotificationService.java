package com.smartcampus.service;

import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.model.*;
import com.smartcampus.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public List<Notification> getForUser(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public long countUnread(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    public Notification markRead(String notificationId, String userId) {
        Notification n = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));
        if (!n.getUserId().equals(userId)) {
            throw new SecurityException("Not your notification");
        }
        n.setRead(true);
        return notificationRepository.save(n);
    }

    public void markAllRead(String userId) {
        notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream().filter(n -> !n.isRead())
            .forEach(n -> { n.setRead(true); notificationRepository.save(n); });
    }

    // ── Internal helpers ────────────────────────────────────────────────────

    public void notifyBookingReviewed(Booking booking) {
        Notification.NotificationType type = booking.getStatus() == Booking.BookingStatus.APPROVED
            ? Notification.NotificationType.BOOKING_APPROVED
            : Notification.NotificationType.BOOKING_REJECTED;

        String resourceName = booking.getResource() != null
            ? booking.getResource().getName() : "resource";

        String msg = booking.getStatus() == Booking.BookingStatus.APPROVED
            ? "Your booking for \"" + resourceName + "\" has been approved."
            : "Your booking for \"" + resourceName + "\" was rejected."
              + (booking.getReviewReason() != null ? " Reason: " + booking.getReviewReason() : "");

        push(booking.getUserId(), type, msg, booking.getId(), "BOOKING");
    }

    public void notifyTicketStatusChanged(Ticket ticket) {
        String snippet = ticket.getDescription().length() > 50
            ? ticket.getDescription().substring(0, 50) + "..." : ticket.getDescription();
        String msg = "Your ticket \"" + snippet + "\" is now " + ticket.getStatus().name() + ".";
        push(ticket.getUserId(), Notification.NotificationType.TICKET_STATUS_CHANGED,
             msg, ticket.getId(), "TICKET");
    }

    public void notifyCommentAdded(Ticket ticket, User commenter) {
        if (ticket.getUserId().equals(commenter.getId())) return;
        String msg = commenter.getName() + " commented on your ticket.";
        push(ticket.getUserId(), Notification.NotificationType.COMMENT_ADDED,
             msg, ticket.getId(), "TICKET");
    }

    private void push(String recipientId, Notification.NotificationType type,
                      String message, String refId, String refType) {
        notificationRepository.save(Notification.builder()
            .userId(recipientId)
            .type(type)
            .message(message)
            .refId(refId)
            .refType(refType)
            .read(false)
            .build());
    }
}
