package com.smartcampus.controller;

import com.smartcampus.model.Booking;
import com.smartcampus.model.Booking.BookingStatus;
import com.smartcampus.model.Resource;
import com.smartcampus.model.User;
import com.smartcampus.service.BookingService;
import com.smartcampus.service.ResourceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final ResourceService resourceService;

    /** GET /api/bookings/me */
    @GetMapping("/me")
    public ResponseEntity<List<Booking>> myBookings(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(bookingService.getMyBookings(user.getId()));
    }

    /** GET /api/bookings — ADMIN */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Booking>> allBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    /** GET /api/bookings/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Booking> getById(@PathVariable String id) {
        return ResponseEntity.ok(bookingService.getById(id));
    }

    /** POST /api/bookings */
    @PostMapping
    public ResponseEntity<Booking> create(@RequestBody Map<String, Object> body,
                                          @AuthenticationPrincipal User user) {
        String resourceId = (String) ((Map<?, ?>) body.get("resource")).get("id");
        Resource resource = resourceService.getById(resourceId);

        Booking booking = Booking.builder()
            .user(user)
            .resource(resource)
            .bookingDate(java.time.LocalDate.parse((String) body.get("bookingDate")))
            .startTime((String) body.get("startTime"))
            .endTime((String) body.get("endTime"))
            .purpose((String) body.get("purpose"))
            .expectedAttendees(body.get("expectedAttendees") != null
                ? ((Number) body.get("expectedAttendees")).intValue() : null)
            .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(booking));
    }

    /** PATCH /api/bookings/{id}/review — ADMIN */
    @PatchMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Booking> review(@PathVariable String id,
                                          @RequestBody Map<String, String> body,
                                          @AuthenticationPrincipal User admin) {
        return ResponseEntity.ok(bookingService.review(
            id, admin, BookingStatus.valueOf(body.get("status")), body.get("reason")));
    }

    /** DELETE /api/bookings/{id} — cancel */
    @DeleteMapping("/{id}")
    public ResponseEntity<Booking> cancel(@PathVariable String id,
                                          @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(bookingService.cancel(id, user));
    }
}
